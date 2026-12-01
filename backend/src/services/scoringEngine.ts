import {
  ATSCompatibilityResult,
  CategoryScores,
  ExtractedFeatures,
  KeywordAnalysisResult,
  NLPAnalysisDetails,
  ResumeGrade,
} from '../types/resume';

export interface ScoringOutput {
  overallScore: number;
  grade: ResumeGrade;
  categoryScores: CategoryScores;
}

/**
 * Maps a numeric 0-100 score to a letter grade per project specification.
 */
export function calculateGrade(score: number): ResumeGrade {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  return 'D';
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Calculates transparent, deterministic category scores and final weighted score:
 * - Content Quality: 30%
 * - Keyword Optimization: 20%
 * - Formatting: 15%
 * - Experience: 20%
 * - ATS Compatibility: 15%
 */
export function calculateResumeScores(
  rawText: string,
  features: ExtractedFeatures,
  nlpDetails: NLPAnalysisDetails,
  atsResult: ATSCompatibilityResult,
  keywordResult: KeywordAnalysisResult
): ScoringOutput {
  // 1. Content Quality (0-100, Weight 30%)
  // Evaluates word count depth, action verbs, quantifiable metrics, and technical skill breadth
  const wordDepthScore =
    features.wordCount >= 400 && features.wordCount <= 950
      ? 30
      : features.wordCount >= 250 && features.wordCount <= 1200
        ? 22
        : features.wordCount >= 120
          ? 12
          : 5;
  const actionVerbScore = Math.min(25, Math.round((features.actionVerbCount / 12) * 25));
  const quantifiableScore = Math.min(
    25,
    Math.round((features.quantifiableAchievementCount / 5) * 25)
  );
  const skillBreadthScore = Math.min(20, Math.round((features.technicalSkillCount / 10) * 20));
  const contentQualityScore = clampScore(
    wordDepthScore + actionVerbScore + quantifiableScore + skillBreadthScore
  );

  // 2. Keyword Optimization (0-100, Weight 20%)
  // Evaluates target role keyword coverage & ATS keyword density
  const roleCoverageComponent = Math.min(70, Math.round(keywordResult.roleKeywordMatchRate * 0.85));
  const atsKeywordComponent = Math.min(30, Math.round((features.atsKeywordCount / 10) * 30));
  const keywordOptimizationScore = clampScore(roleCoverageComponent + atsKeywordComponent);

  // 3. Formatting (0-100, Weight 15%)
  // Evaluates standard section structure, bullet points, contact info, and clean text
  const sectionScore = Math.min(40, Math.round((features.sectionCount / 5) * 40));
  const hasBullets = /[•\-*▪►]/.test(rawText);
  const bulletScore = hasBullets ? 20 : 6;
  const contactScore =
    (nlpDetails.contactInfo.hasEmail ? 12 : 0) +
    (nlpDetails.contactInfo.hasPhone ? 12 : 0) +
    (nlpDetails.contactInfo.hasLinkedIn || nlpDetails.contactInfo.hasGitHubOrPortfolio ? 6 : 0);
  const warningPenalty = Math.min(20, atsResult.formattingWarnings.length * 7);
  const formattingScore = clampScore(sectionScore + bulletScore + contactScore + 10 - warningPenalty);

  // 4. Experience (0-100, Weight 20%)
  // Evaluates work/internship experience, projects, education, and certifications
  const expPresence = features.hasExperienceSection ? 38 : 0;
  const expDetailDepth = Math.min(
    22,
    Math.round((nlpDetails.experienceDetails.length / 5) * 22)
  );
  const projectScore = features.hasProjectsSection
    ? Math.min(22, 12 + nlpDetails.projectDetails.length * 2)
    : 0;
  const eduScore = features.hasEducationSection ? 12 : 0;
  const certScore = features.hasCertificationsSection ? 6 : 0;
  const experienceScore = clampScore(
    expPresence + expDetailDepth + projectScore + eduScore + certScore
  );

  // 5. ATS Compatibility (0-100, Weight 15%)
  const atsCompatibilityScore = clampScore(atsResult.score);

  const weights = {
    contentQuality: 0.3,
    keywordOptimization: 0.2,
    formatting: 0.15,
    experience: 0.2,
    atsCompatibility: 0.15,
  };

  const categoryScores: CategoryScores = {
    contentQuality: {
      name: 'Content Quality',
      weight: 30,
      score: contentQualityScore,
      weightedContribution: Number((contentQualityScore * weights.contentQuality).toFixed(2)),
      explanation: `${features.wordCount} words, ${features.actionVerbCount} action verbs, ${features.quantifiableAchievementCount} quantified metrics, and ${features.technicalSkillCount} skills.`,
    },
    keywordOptimization: {
      name: 'Keyword Optimization',
      weight: 20,
      score: keywordOptimizationScore,
      weightedContribution: Number(
        (keywordOptimizationScore * weights.keywordOptimization).toFixed(2)
      ),
      explanation: `Matched ${keywordResult.matchedRoleKeywords.length} target-role keywords (${keywordResult.roleKeywordMatchRate}% coverage).`,
    },
    formatting: {
      name: 'Formatting',
      weight: 15,
      score: formattingScore,
      weightedContribution: Number((formattingScore * weights.formatting).toFixed(2)),
      explanation: `${features.sectionCount} recognized sections, ${
        hasBullets ? 'bulleted structure detected' : 'no bullet points detected'
      }, ${atsResult.formattingWarnings.length} formatting warning(s).`,
    },
    experience: {
      name: 'Experience',
      weight: 20,
      score: experienceScore,
      weightedContribution: Number((experienceScore * weights.experience).toFixed(2)),
      explanation: `${features.hasExperienceSection ? 'Experience' : 'No Experience'} section, ${
        features.hasProjectsSection ? 'Projects' : 'No Projects'
      }, ${features.hasEducationSection ? 'Education' : 'No Education'}, ${
        features.hasCertificationsSection ? 'Certifications' : 'No Certifications'
      }.`,
    },
    atsCompatibility: {
      name: 'ATS Compatibility',
      weight: 15,
      score: atsCompatibilityScore,
      weightedContribution: Number(
        (atsCompatibilityScore * weights.atsCompatibility).toFixed(2)
      ),
      explanation: `Passed ${atsResult.passedChecks.length} of ${
        atsResult.passedChecks.length + atsResult.failedChecks.length
      } ATS structural checks.`,
    },
  };

  const rawOverall =
    categoryScores.contentQuality.weightedContribution +
    categoryScores.keywordOptimization.weightedContribution +
    categoryScores.formatting.weightedContribution +
    categoryScores.experience.weightedContribution +
    categoryScores.atsCompatibility.weightedContribution;

  const overallScore = clampScore(rawOverall);
  const grade = calculateGrade(overallScore);

  return {
    overallScore,
    grade,
    categoryScores,
  };
}
