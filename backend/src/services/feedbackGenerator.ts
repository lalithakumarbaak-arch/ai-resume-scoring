import {
  ATSCompatibilityResult,
  CategoryScores,
  ExtractedFeatures,
  FeedbackResult,
  IndustryAnalysisResult,
  KeywordAnalysisResult,
} from '../types/resume';

/**
 * Generates actionable, score-driven feedback across all five evaluation dimensions.
 */
export function generateFeedback(
  overallScore: number,
  categoryScores: CategoryScores,
  features: ExtractedFeatures,
  atsResult: ATSCompatibilityResult,
  keywordResult: KeywordAnalysisResult,
  industryResult: IndustryAnalysisResult
): FeedbackResult {
  let overallTier: FeedbackResult['overallTier'] = 'Needs Improvement';
  let summary = 'Add clear resume sections, relevant skills and project details.';

  if (overallScore >= 80) {
    overallTier = 'Excellent';
    summary = 'Your resume has good content quality and relevant skills.';
  } else if (overallScore >= 60) {
    overallTier = 'Average';
    summary = 'Consider adding more technical skills and measurable achievements.';
  }

  const contentSuggestions: string[] = [];
  if (features.actionVerbCount < 8) {
    contentSuggestions.push(
      `Only ${features.actionVerbCount} strong action verbs detected. Start bullet points with verbs like "Architected", "Implemented", "Optimized", or "Automated".`
    );
  }
  if (features.quantifiableAchievementCount < 3) {
    contentSuggestions.push(
      `Detected ${features.quantifiableAchievementCount} quantifiable achievement(s). Add measurable outcomes (e.g., "Reduced API latency by 35%", "Served 500+ users").`
    );
  }
  if (features.wordCount < 250) {
    contentSuggestions.push(
      'Resume length is brief. Elaborate on technical architecture, tools used, and project outcomes.'
    );
  } else if (features.wordCount > 1100) {
    contentSuggestions.push(
      'Resume text is lengthy. Trim older or redundant points to keep recruiter scanning crisp.'
    );
  }
  if (contentSuggestions.length === 0) {
    contentSuggestions.push(
      `Strong content quality (${categoryScores.contentQuality.score}/100) with ${features.actionVerbCount} action verbs and ${features.quantifiableAchievementCount} measurable metrics.`
    );
  }

  const keywordSuggestions: string[] = [];
  if (keywordResult.roleKeywordMatchRate < 60) {
    keywordSuggestions.push(
      `Role keyword coverage for ${industryResult.targetRole} is ${keywordResult.roleKeywordMatchRate}%. Add relevant keywords you genuinely possess: ${keywordResult.missingRoleKeywords
        .slice(0, 6)
        .join(', ')}.`
    );
  } else {
    keywordSuggestions.push(
      `Good keyword alignment (${keywordResult.roleKeywordMatchRate}%). Maintain natural keyword placement across Summary, Skills, and Experience.`
    );
  }
  if (features.technicalSkillCount < 8) {
    keywordSuggestions.push(
      'Group your technical skills into clear categories (Languages, Frameworks, Tools, Databases) for faster scanning.'
    );
  }

  const formattingSuggestions: string[] = [];
  if (atsResult.formattingWarnings.length > 0) {
    formattingSuggestions.push(...atsResult.formattingWarnings);
  }
  if (features.sectionCount < 4) {
    formattingSuggestions.push(
      `Detected ${features.sectionCount} standard sections. Use explicit headings: Summary, Skills, Experience, Projects, Education.`
    );
  }
  if (formattingSuggestions.length === 0) {
    formattingSuggestions.push(
      `Clean section layout (${categoryScores.formatting.score}/100) with clear headings and scannable structure.`
    );
  }

  const experienceSuggestions: string[] = [];
  if (!features.hasExperienceSection) {
    experienceSuggestions.push(
      'No dedicated Experience section detected. Include internships, freelance work, or open-source roles with dates and bullet points.'
    );
  }
  if (!features.hasProjectsSection) {
    experienceSuggestions.push(
      'Add a Projects section detailing 2–3 key projects, tech stack, and measurable results.'
    );
  }
  if (!features.hasCertificationsSection) {
    experienceSuggestions.push(
      'Consider adding relevant Certifications or verified coursework if you hold any.'
    );
  }
  if (experienceSuggestions.length === 0) {
    experienceSuggestions.push(
      `Well-rounded background (${categoryScores.experience.score}/100) covering Experience, Projects, Education, and Certifications.`
    );
  }

  const atsSuggestions: string[] = [...atsResult.suggestions];

  return {
    overallTier,
    summary,
    contentSuggestions,
    keywordSuggestions,
    formattingSuggestions,
    experienceSuggestions,
    atsSuggestions,
  };
}
