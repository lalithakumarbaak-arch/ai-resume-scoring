import { RandomForestClassifier } from 'ml-random-forest';
import {
  LABEL_INDEX_TO_CATEGORY,
  SYNTHETIC_TRAINING_DATASET,
} from '../data/mlTrainingData';
import {
  ExtractedFeatures,
  MLClassificationResult,
  MLQualityCategory,
} from '../types/resume';

const CLASSES: MLQualityCategory[] = ['Needs Improvement', 'Average', 'Excellent'];

interface TrainedModelBundle {
  classifier: RandomForestClassifier;
  evaluationMetrics: MLClassificationResult['evaluationMetrics'];
}

let cachedBundle: TrainedModelBundle | null = null;

/**
 * Converts ExtractedFeatures into the normalized 10-element numerical feature vector.
 */
export function buildFeatureVector(features: ExtractedFeatures): {
  vector: number[];
  named: Record<string, number>;
} {
  const wordCountNorm = Number(Math.min(1.5, features.wordCount / 800).toFixed(3));
  const sectionCountNorm = Number(Math.min(1.0, features.sectionCount / 6).toFixed(3));
  const actionVerbNorm = Number(Math.min(1.0, features.actionVerbCount / 15).toFixed(3));
  const quantifiableNorm = Number(
    Math.min(1.0, features.quantifiableAchievementCount / 6).toFixed(3)
  );
  const techSkillNorm = Number(Math.min(1.0, features.technicalSkillCount / 15).toFixed(3));
  const atsKeywordNorm = Number(Math.min(1.0, features.atsKeywordCount / 10).toFixed(3));
  const hasEdu = features.hasEducationSection ? 1 : 0;
  const hasExp = features.hasExperienceSection ? 1 : 0;
  const hasProj = features.hasProjectsSection ? 1 : 0;
  const hasCert = features.hasCertificationsSection ? 1 : 0;

  return {
    vector: [
      wordCountNorm,
      sectionCountNorm,
      actionVerbNorm,
      quantifiableNorm,
      techSkillNorm,
      atsKeywordNorm,
      hasEdu,
      hasExp,
      hasProj,
      hasCert,
    ],
    named: {
      wordCountNormalized: wordCountNorm,
      sectionCountNormalized: sectionCountNorm,
      actionVerbNormalized: actionVerbNorm,
      quantifiableNormalized: quantifiableNorm,
      technicalSkillNormalized: techSkillNorm,
      atsKeywordNormalized: atsKeywordNorm,
      hasEducation: hasEdu,
      hasExperience: hasExp,
      hasProjects: hasProj,
      hasCertifications: hasCert,
    },
  };
}

/**
 * Trains and evaluates the Random Forest Classifier once (cached in memory).
 * Uses an 80/20 stratified split across the 60 synthetic benchmark vectors for evaluation,
 * then trains the final production classifier on all 60 synthetic vectors.
 */
function getTrainedClassifier(): TrainedModelBundle {
  if (cachedBundle) return cachedBundle;

  // Stratified 80/20 split per class (16 train, 4 test per class => 48 train, 12 test)
  const trainX: number[][] = [];
  const trainY: number[] = [];
  const testX: number[][] = [];
  const testY: number[] = [];

  for (const classLabel of [0, 1, 2] as const) {
    const classSamples = SYNTHETIC_TRAINING_DATASET.filter((s) => s.label === classLabel);
    classSamples.forEach((sample, idx) => {
      if (idx % 5 === 4) {
        testX.push(sample.features);
        testY.push(sample.label);
      } else {
        trainX.push(sample.features);
        trainY.push(sample.label);
      }
    });
  }

  const evalForest = new RandomForestClassifier({
    seed: 42,
    nEstimators: 35,
    maxFeatures: 0.7,
    replacement: true,
    useSampleBagging: true,
  });
  evalForest.train(trainX, trainY);
  const evalPredictions = evalForest.predict(testX);

  const confusionMatrix: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];

  let correct = 0;
  for (let i = 0; i < testY.length; i++) {
    const actual = testY[i];
    const predicted = Math.round(evalPredictions[i]);
    if (actual >= 0 && actual <= 2 && predicted >= 0 && predicted <= 2) {
      confusionMatrix[actual][predicted] += 1;
    }
    if (actual === predicted) {
      correct += 1;
    }
  }

  const accuracy = Number(((correct / testY.length) * 100).toFixed(1));

  const perClassMetrics = ([0, 1, 2] as const).map((cls) => {
    const tp = confusionMatrix[cls][cls];
    const fp = confusionMatrix.reduce((sum, row, r) => (r !== cls ? sum + row[cls] : sum), 0);
    const fn = confusionMatrix[cls].reduce((sum, val, c) => (c !== cls ? sum + val : sum), 0);

    const precision = tp + fp > 0 ? Number(((tp / (tp + fp)) * 100).toFixed(1)) : 0;
    const recall = tp + fn > 0 ? Number(((tp / (tp + fn)) * 100).toFixed(1)) : 0;
    const f1Score =
      precision + recall > 0
        ? Number(((2 * precision * recall) / (precision + recall)).toFixed(1))
        : 0;

    return {
      label: LABEL_INDEX_TO_CATEGORY[cls],
      precision,
      recall,
      f1Score,
    };
  });

  // Train final classifier on full synthetic dataset
  const fullForest = new RandomForestClassifier({
    seed: 42,
    nEstimators: 45,
    maxFeatures: 0.7,
    replacement: true,
    useSampleBagging: true,
  });
  fullForest.train(
    SYNTHETIC_TRAINING_DATASET.map((s) => s.features),
    SYNTHETIC_TRAINING_DATASET.map((s) => s.label)
  );

  cachedBundle = {
    classifier: fullForest,
    evaluationMetrics: {
      accuracy,
      trainSamples: trainX.length,
      testSamples: testX.length,
      classes: CLASSES,
      confusionMatrix,
      perClassMetrics,
    },
  };

  return cachedBundle;
}

/**
 * Predicts resume quality category independently of the weighted score formula.
 */
export function classifyResumeWithML(features: ExtractedFeatures): MLClassificationResult {
  const { classifier, evaluationMetrics } = getTrainedClassifier();
  const { vector, named } = buildFeatureVector(features);

  const [rawPredicted] = classifier.predict([vector]);
  const predictedIndex = Math.max(0, Math.min(2, Math.round(rawPredicted)));
  const predictedCategory = LABEL_INDEX_TO_CATEGORY[predictedIndex];

  // Estimate per-class probabilities from ensemble estimators if available
  const votes = [0, 0, 0];
  if (classifier.estimators && classifier.estimators.length > 0) {
    for (const tree of classifier.estimators) {
      const [treePred] = tree.predict([vector]);
      const idx = Math.max(0, Math.min(2, Math.round(treePred)));
      votes[idx] += 1;
    }
  } else {
    votes[predictedIndex] = 1;
  }

  const totalVotes = votes.reduce((a, b) => a + b, 0) || 1;
  const probNeeds = Number(((votes[0] / totalVotes) * 100).toFixed(1));
  const probAvg = Number(((votes[1] / totalVotes) * 100).toFixed(1));
  const probExc = Number(((votes[2] / totalVotes) * 100).toFixed(1));

  return {
    predictedCategory,
    confidence: Math.max(probNeeds, probAvg, probExc),
    classProbabilities: {
      Excellent: probExc,
      Average: probAvg,
      'Needs Improvement': probNeeds,
    },
    modelName: 'Random Forest Classifier (ml-random-forest, 45 trees)',
    datasetNotice:
      'Trained on a synthetic 60-sample benchmark feature dataset (not real-world recruiter labels). Kept separate from the weighted resume score.',
    featureVector: named,
    evaluationMetrics,
  };
}
