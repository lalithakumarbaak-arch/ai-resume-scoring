import { JOB_ROLE_PROFILES } from '../data/jobRoles';
import { KeywordAnalysisResult, KeywordFrequencyItem, TargetJobRole } from '../types/resume';
import { containsSkillPhrase } from '../utils/nlpProcessor';

/**
 * Analyzes keyword frequency, keyword density %, and target-role keyword coverage.
 */
export function analyzeKeywords(
  rawText: string,
  lemmatizedTokens: string[],
  tokenFrequencies: Map<string, number>,
  targetRole: TargetJobRole
): KeywordAnalysisResult {
  const lowerText = rawText.toLowerCase();
  const roleProfile = JOB_ROLE_PROFILES[targetRole];
  const roleKeywordPool = Array.from(
    new Set([
      ...roleProfile.coreSkills,
      ...roleProfile.preferredSkills,
      ...roleProfile.atsKeywords,
    ])
  );

  const totalSignificantWords = Math.max(1, lemmatizedTokens.length);

  const roleKeywordSet = new Set(
    roleKeywordPool.flatMap((kw) => kw.toLowerCase().split(/\s+/))
  );

  const topKeywords: KeywordFrequencyItem[] = Array.from(tokenFrequencies.entries())
    .filter(([word]) => word.length >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([keyword, count]) => ({
      keyword,
      count,
      densityPercent: Number(((count / totalSignificantWords) * 100).toFixed(2)),
      isRoleRelevant: roleKeywordSet.has(keyword.toLowerCase()),
    }));

  const matchedRoleKeywords = roleKeywordPool.filter((kw) =>
    containsSkillPhrase(lowerText, kw)
  );
  const missingRoleKeywords = roleKeywordPool.filter(
    (kw) => !containsSkillPhrase(lowerText, kw)
  );

  const roleKeywordMatchRate =
    roleKeywordPool.length > 0
      ? Math.round((matchedRoleKeywords.length / roleKeywordPool.length) * 100)
      : 0;

  return {
    totalSignificantWords: lemmatizedTokens.length,
    uniqueKeywordsCount: tokenFrequencies.size,
    topKeywords,
    matchedRoleKeywords,
    missingRoleKeywords,
    roleKeywordMatchRate,
  };
}
