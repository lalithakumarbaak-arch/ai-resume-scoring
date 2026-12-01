import { JOB_ROLE_PROFILES } from '../data/jobRoles';
import { IndustryAnalysisResult, TargetJobRole } from '../types/resume';
import { containsSkillPhrase } from '../utils/nlpProcessor';

/**
 * Analyzes resume alignment with the selected industry/target job role.
 * Never invents qualifications not found in the uploaded resume.
 */
export function analyzeIndustryFit(
  rawText: string,
  targetRole: TargetJobRole
): IndustryAnalysisResult {
  const lowerText = rawText.toLowerCase();
  const profile = JOB_ROLE_PROFILES[targetRole];

  const allRoleSkills = Array.from(
    new Set([...profile.coreSkills, ...profile.preferredSkills])
  );

  const matchingSkills = allRoleSkills.filter((skill) =>
    containsSkillPhrase(lowerText, skill)
  );
  const missingSkills = allRoleSkills.filter(
    (skill) => !containsSkillPhrase(lowerText, skill)
  );

  const relevantKeywordsFound = profile.atsKeywords.filter((kw) =>
    containsSkillPhrase(lowerText, kw)
  );

  // Core skills carry 65% of role suitability, preferred skills 20%, ATS keywords 15%
  const coreMatches = profile.coreSkills.filter((s) => containsSkillPhrase(lowerText, s)).length;
  const prefMatches = profile.preferredSkills.filter((s) =>
    containsSkillPhrase(lowerText, s)
  ).length;

  const coreRatio = profile.coreSkills.length > 0 ? coreMatches / profile.coreSkills.length : 0;
  const prefRatio =
    profile.preferredSkills.length > 0 ? prefMatches / profile.preferredSkills.length : 0;
  const kwRatio =
    profile.atsKeywords.length > 0
      ? relevantKeywordsFound.length / profile.atsKeywords.length
      : 0;

  const roleSuitabilityScore = Math.min(
    100,
    Math.round(coreRatio * 65 + prefRatio * 20 + kwRatio * 15)
  );

  const suggestions: string[] = [];
  const missingCore = profile.coreSkills.filter((s) => !containsSkillPhrase(lowerText, s));

  if (missingCore.length > 0) {
    suggestions.push(
      `If you have experience with these core ${targetRole} skills, add them explicitly: ${missingCore
        .slice(0, 6)
        .join(', ')}.`
    );
  }
  if (relevantKeywordsFound.length < 4) {
    suggestions.push(
      `Highlight domain workflows such as ${profile.atsKeywords
        .filter((kw) => !relevantKeywordsFound.includes(kw))
        .slice(0, 4)
        .join(', ')} inside your project or experience bullets.`
    );
  }
  if (roleSuitabilityScore >= 75) {
    suggestions.push(
      `Strong alignment with ${targetRole}. Focus on quantifying impact in your top ${matchingSkills
        .slice(0, 3)
        .join(', ')} projects.`
    );
  } else {
    suggestions.push(
      `Build or showcase hands-on portfolio projects demonstrating ${missingSkills
        .slice(0, 4)
        .join(', ')} to strengthen ${targetRole} readiness.`
    );
  }

  return {
    targetRole,
    roleDescription: profile.description,
    matchingSkills,
    missingSkills,
    relevantKeywordsFound,
    roleSuitabilityScore,
    suggestions,
  };
}
