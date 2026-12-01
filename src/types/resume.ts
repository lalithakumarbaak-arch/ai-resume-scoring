export type TargetJobRole =
  | 'Software Developer'
  | 'Data Scientist'
  | 'AI Engineer'
  | 'Web Developer'
  | 'Java Developer'
  | 'Python Developer'
  | 'UI/UX Designer'
  | 'Business Analyst';

export type ResumeGrade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';

export type MLQualityCategory = 'Excellent' | 'Average' | 'Needs Improvement';

export interface JobRoleProfile {
  id: TargetJobRole;
  title: TargetJobRole;
  description: string;
  coreSkills: string[];
  preferredSkills: string[];
  atsKeywords: string[];
}

export interface NLPAnalysisDetails {
  rawTextLength: number;
  normalizedPreview: string;
  totalTokens: number;
  filteredTokensCount: number;
  lemmatizedSample: Array<{ original: string; lemma: string }>;
  topKeywords: string[];
  identifiedSkills: string[];
  educationDetails: string[];
  experienceDetails: string[];
  projectDetails: string[];
  certificationDetails: string[];
  detectedSections: string[];
  contactInfo: {
    hasEmail: boolean;
    hasPhone: boolean;
    hasLinkedIn: boolean;
    hasGitHubOrPortfolio: boolean;
  };
}

export interface ExtractedFeatures {
  wordCount: number;
  sectionCount: number;
  actionVerbCount: number;
  quantifiableAchievementCount: number;
  technicalSkillCount: number;
  atsKeywordCount: number;
  hasEducationSection: boolean;
  hasExperienceSection: boolean;
  hasProjectsSection: boolean;
  hasCertificationsSection: boolean;
}

export interface CategoryScoreDetail {
  name: string;
  weight: number;
  score: number;
  weightedContribution: number;
  explanation: string;
}

export interface CategoryScores {
  contentQuality: CategoryScoreDetail;
  keywordOptimization: CategoryScoreDetail;
  formatting: CategoryScoreDetail;
  experience: CategoryScoreDetail;
  atsCompatibility: CategoryScoreDetail;
}

export interface MLClassificationResult {
  predictedCategory: MLQualityCategory;
  confidence: number;
  classProbabilities: {
    Excellent: number;
    Average: number;
    'Needs Improvement': number;
  };
  modelName: string;
  datasetNotice: string;
  featureVector: Record<string, number>;
  evaluationMetrics: {
    accuracy: number;
    trainSamples: number;
    testSamples: number;
    classes: MLQualityCategory[];
    confusionMatrix: number[][];
    perClassMetrics: Array<{
      label: MLQualityCategory;
      precision: number;
      recall: number;
      f1Score: number;
    }>;
  };
}

export interface ATSCheckItem {
  id: string;
  label: string;
  passed: boolean;
  details: string;
}

export interface ATSCompatibilityResult {
  score: number;
  disclaimer: string;
  passedChecks: ATSCheckItem[];
  failedChecks: ATSCheckItem[];
  missingKeywords: string[];
  missingSections: string[];
  formattingWarnings: string[];
  suggestions: string[];
}

export interface KeywordFrequencyItem {
  keyword: string;
  count: number;
  densityPercent: number;
  isRoleRelevant: boolean;
}

export interface KeywordAnalysisResult {
  totalSignificantWords: number;
  uniqueKeywordsCount: number;
  topKeywords: KeywordFrequencyItem[];
  matchedRoleKeywords: string[];
  missingRoleKeywords: string[];
  roleKeywordMatchRate: number;
}

export interface IndustryAnalysisResult {
  targetRole: TargetJobRole;
  roleDescription: string;
  matchingSkills: string[];
  missingSkills: string[];
  relevantKeywordsFound: string[];
  roleSuitabilityScore: number;
  suggestions: string[];
}

export interface FeedbackResult {
  overallTier: 'Excellent' | 'Average' | 'Needs Improvement';
  summary: string;
  contentSuggestions: string[];
  keywordSuggestions: string[];
  formattingSuggestions: string[];
  experienceSuggestions: string[];
  atsSuggestions: string[];
}

export interface ResumeAnalysisResult {
  id: string;
  filename: string;
  fileSizeBytes: number;
  fileType: string;
  analyzedAt: string;
  targetRole: TargetJobRole;
  extractedText: string;
  overallScore: number;
  grade: ResumeGrade;
  categoryScores: CategoryScores;
  features: ExtractedFeatures;
  nlpDetails: NLPAnalysisDetails;
  mlClassification: MLClassificationResult;
  atsCompatibility: ATSCompatibilityResult;
  keywordAnalysis: KeywordAnalysisResult;
  industryAnalysis: IndustryAnalysisResult;
  feedback: FeedbackResult;
}

export interface HistorySummary {
  id: string;
  filename: string;
  fileSizeBytes: number;
  analyzedAt: string;
  overallScore: number;
  grade: ResumeGrade;
  targetRole: TargetJobRole;
  atsScore: number;
  mlCategory: MLQualityCategory;
}

export interface DashboardStats {
  totalResumesAnalyzed: number;
  averageScore: number;
  excellentResumes: number;
  needsImprovementResumes: number;
  averageAtsScore: number;
  gradeDistribution: Array<{ grade: ResumeGrade; count: number }>;
  scoreDistribution: Array<{ range: string; count: number }>;
  recentAnalyses: HistorySummary[];
}

export interface PreviewTextResponse {
  filename: string;
  fileSizeBytes: number;
  fileType: string;
  extractedText: string;
  wordCount: number;
}
