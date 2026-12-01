import { MLQualityCategory } from '../types/resume';

/**
 * Synthetic benchmark training dataset for the Random Forest Resume Quality Classifier.
 *
 * IMPORTANT TRANSPARENCY NOTE:
 * These 60 feature vectors are synthetic/curated training examples designed to represent
 * typical feature profiles across three resume quality tiers (0 = Needs Improvement,
 * 1 = Average, 2 = Excellent). They are NOT claimed to be real-world hiring data.
 *
 * Feature Vector Order (10 numerical features):
 * [0] wordCountNormalized (wordCount / 800, capped at 1.5)
 * [1] sectionCountNormalized (sectionCount / 6, capped at 1.0)
 * [2] actionVerbCountNormalized (actionVerbCount / 15, capped at 1.0)
 * [3] quantifiableAchievementCountNormalized (quantifiableCount / 6, capped at 1.0)
 * [4] technicalSkillCountNormalized (techSkillCount / 15, capped at 1.0)
 * [5] atsKeywordCountNormalized (atsKeywordCount / 10, capped at 1.0)
 * [6] hasEducationSection (0 or 1)
 * [7] hasExperienceSection (0 or 1)
 * [8] hasProjectsSection (0 or 1)
 * [9] hasCertificationsSection (0 or 1)
 */

export interface TrainingSample {
  features: number[];
  label: 0 | 1 | 2; // 0 = Needs Improvement, 1 = Average, 2 = Excellent
}

export const LABEL_INDEX_TO_CATEGORY: Record<number, MLQualityCategory> = {
  0: 'Needs Improvement',
  1: 'Average',
  2: 'Excellent',
};

export const SYNTHETIC_TRAINING_DATASET: TrainingSample[] = [
  // Class 2: Excellent (20 samples)
  { features: [0.85, 1.00, 0.93, 1.00, 0.93, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.78, 0.83, 0.87, 0.83, 0.87, 0.80, 1, 1, 1, 1], label: 2 },
  { features: [0.92, 1.00, 1.00, 1.00, 1.00, 1.00, 1, 1, 1, 1], label: 2 },
  { features: [0.72, 0.83, 0.80, 0.67, 0.80, 0.80, 1, 1, 1, 0], label: 2 },
  { features: [0.88, 1.00, 0.87, 0.83, 0.93, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.68, 0.83, 0.73, 0.83, 0.87, 0.70, 1, 1, 1, 1], label: 2 },
  { features: [0.95, 1.00, 0.93, 1.00, 0.87, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.75, 0.83, 0.80, 0.83, 0.80, 0.80, 1, 1, 1, 1], label: 2 },
  { features: [0.80, 0.83, 0.93, 0.67, 0.93, 0.80, 1, 1, 1, 0], label: 2 },
  { features: [0.82, 1.00, 0.80, 0.83, 0.87, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.70, 0.83, 0.87, 0.67, 0.80, 0.70, 1, 1, 1, 1], label: 2 },
  { features: [0.90, 1.00, 0.87, 1.00, 1.00, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.76, 0.83, 0.73, 0.83, 0.87, 0.80, 1, 1, 1, 0], label: 2 },
  { features: [0.84, 1.00, 0.93, 0.83, 0.80, 0.90, 1, 1, 1, 1], label: 2 },
  { features: [0.65, 0.83, 0.80, 0.67, 0.87, 0.80, 1, 1, 1, 1], label: 2 },
  { features: [1.02, 1.00, 1.00, 1.00, 0.93, 1.00, 1, 1, 1, 1], label: 2 },
  { features: [0.74, 0.83, 0.80, 0.83, 0.73, 0.80, 1, 1, 1, 1], label: 2 },
  { features: [0.86, 1.00, 0.87, 0.67, 0.93, 0.80, 1, 1, 1, 1], label: 2 },
  { features: [0.79, 0.83, 0.87, 0.83, 0.80, 0.90, 1, 1, 1, 0], label: 2 },
  { features: [0.91, 1.00, 0.93, 0.83, 0.93, 0.80, 1, 1, 1, 1], label: 2 },

  // Class 1: Average (20 samples)
  { features: [0.52, 0.67, 0.47, 0.33, 0.53, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.48, 0.67, 0.40, 0.17, 0.47, 0.40, 1, 1, 0, 0], label: 1 },
  { features: [0.60, 0.67, 0.53, 0.33, 0.60, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.45, 0.50, 0.47, 0.33, 0.53, 0.50, 1, 0, 1, 1], label: 1 },
  { features: [0.55, 0.67, 0.53, 0.50, 0.47, 0.40, 1, 1, 1, 0], label: 1 },
  { features: [0.58, 0.67, 0.40, 0.33, 0.60, 0.60, 1, 1, 0, 1], label: 1 },
  { features: [0.42, 0.67, 0.33, 0.17, 0.53, 0.40, 1, 1, 1, 0], label: 1 },
  { features: [0.62, 0.67, 0.60, 0.33, 0.53, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.50, 0.50, 0.47, 0.33, 0.47, 0.50, 1, 1, 0, 0], label: 1 },
  { features: [0.54, 0.67, 0.40, 0.50, 0.60, 0.40, 1, 0, 1, 1], label: 1 },
  { features: [0.46, 0.67, 0.53, 0.17, 0.40, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.64, 0.67, 0.47, 0.33, 0.67, 0.50, 1, 1, 0, 0], label: 1 },
  { features: [0.49, 0.67, 0.40, 0.33, 0.47, 0.60, 1, 1, 1, 0], label: 1 },
  { features: [0.57, 0.50, 0.53, 0.17, 0.53, 0.40, 1, 1, 1, 0], label: 1 },
  { features: [0.44, 0.67, 0.47, 0.33, 0.60, 0.50, 1, 0, 1, 0], label: 1 },
  { features: [0.59, 0.67, 0.33, 0.50, 0.53, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.51, 0.67, 0.53, 0.33, 0.40, 0.40, 1, 1, 0, 1], label: 1 },
  { features: [0.53, 0.50, 0.47, 0.33, 0.53, 0.50, 1, 1, 1, 0], label: 1 },
  { features: [0.61, 0.67, 0.40, 0.33, 0.47, 0.60, 1, 1, 1, 0], label: 1 },
  { features: [0.47, 0.67, 0.53, 0.17, 0.60, 0.40, 1, 1, 0, 0], label: 1 },

  // Class 0: Needs Improvement (20 samples)
  { features: [0.20, 0.33, 0.13, 0.00, 0.20, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.25, 0.33, 0.20, 0.00, 0.27, 0.10, 1, 0, 0, 0], label: 0 },
  { features: [0.15, 0.17, 0.07, 0.00, 0.13, 0.10, 0, 0, 0, 0], label: 0 },
  { features: [0.30, 0.33, 0.20, 0.17, 0.20, 0.20, 1, 0, 1, 0], label: 0 },
  { features: [0.22, 0.33, 0.13, 0.00, 0.13, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.28, 0.50, 0.20, 0.00, 0.27, 0.20, 1, 1, 0, 0], label: 0 },
  { features: [0.18, 0.17, 0.13, 0.00, 0.20, 0.10, 0, 1, 0, 0], label: 0 },
  { features: [0.32, 0.33, 0.27, 0.00, 0.20, 0.30, 1, 0, 0, 0], label: 0 },
  { features: [0.24, 0.33, 0.07, 0.00, 0.27, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.19, 0.33, 0.20, 0.00, 0.13, 0.10, 0, 0, 1, 0], label: 0 },
  { features: [0.34, 0.33, 0.13, 0.17, 0.27, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.26, 0.50, 0.20, 0.00, 0.20, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.14, 0.17, 0.07, 0.00, 0.07, 0.10, 1, 0, 0, 0], label: 0 },
  { features: [0.29, 0.33, 0.27, 0.00, 0.20, 0.20, 0, 1, 0, 0], label: 0 },
  { features: [0.21, 0.33, 0.13, 0.00, 0.27, 0.10, 1, 0, 0, 0], label: 0 },
  { features: [0.31, 0.33, 0.20, 0.17, 0.13, 0.20, 1, 0, 1, 0], label: 0 },
  { features: [0.17, 0.33, 0.13, 0.00, 0.20, 0.10, 0, 0, 0, 0], label: 0 },
  { features: [0.27, 0.33, 0.20, 0.00, 0.27, 0.30, 1, 0, 0, 0], label: 0 },
  { features: [0.23, 0.33, 0.07, 0.00, 0.13, 0.20, 1, 0, 0, 0], label: 0 },
  { features: [0.33, 0.50, 0.20, 0.00, 0.20, 0.20, 1, 0, 0, 0], label: 0 },
];
