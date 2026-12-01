import natural from 'natural';
import nlp from 'compromise';
import {
  ACTION_VERBS,
  CERTIFICATION_KEYWORDS,
  CUSTOM_STOP_WORDS,
  EDUCATION_KEYWORDS,
  LEMMA_OVERRIDES,
  SECTION_PATTERNS,
  TECHNICAL_SKILLS,
} from '../data/nlpDictionaries';
import { JOB_ROLE_PROFILES } from '../data/jobRoles';
import { ExtractedFeatures, NLPAnalysisDetails, TargetJobRole } from '../types/resume';

const tokenizer = new natural.WordTokenizer();
const stopWordsSet = new Set<string>([
  ...natural.stopwords.map((w) => w.toLowerCase()),
  ...Array.from(CUSTOM_STOP_WORDS),
]);

export interface NLPProcessingOutput {
  nlpDetails: NLPAnalysisDetails;
  features: ExtractedFeatures;
  lemmatizedTokens: string[];
  tokenFrequencies: Map<string, number>;
}

/**
 * Escapes special regex characters in a skill/keyword phrase.
 */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks if a skill or phrase appears in lowercase text with clean boundaries.
 */
export function containsSkillPhrase(lowerText: string, phrase: string): boolean {
  const escaped = escapeRegex(phrase.toLowerCase());
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
  return pattern.test(lowerText);
}

/**
 * Performs lemmatization using dictionary overrides + compromise verb/noun normalization.
 */
function lemmatizeToken(token: string): string {
  const lower = token.toLowerCase();
  if (LEMMA_OVERRIDES[lower]) {
    return LEMMA_OVERRIDES[lower];
  }

  try {
    const doc = nlp(lower);
    if (doc.verbs().length > 0) {
      const infinitive = doc.verbs().toInfinitive().out('text').trim().toLowerCase();
      if (infinitive && /^[a-z]+$/.test(infinitive)) {
        return infinitive;
      }
    }
    if (doc.nouns().length > 0) {
      const singular = doc.nouns().toSingular().out('text').trim().toLowerCase();
      if (singular && /^[a-z]+$/.test(singular)) {
        return singular;
      }
    }
  } catch {
    // Fallback below
  }

  return lower;
}

/**
 * Extracts lines belonging to a given section header until the next recognized section header.
 */
function extractSectionLines(rawText: string, sectionKey: string): string[] {
  const lines = rawText.split('\n').map((l) => l.trim());
  const targetConfig = SECTION_PATTERNS.find((s) => s.key === sectionKey);
  if (!targetConfig) return [];

  let capturing = false;
  const collected: string[] = [];

  for (const line of lines) {
    if (!line) continue;

    const matchedSection = SECTION_PATTERNS.find((sec) =>
      sec.patterns.some((rx) => rx.test(line))
    );

    if (matchedSection) {
      if (matchedSection.key === sectionKey) {
        capturing = true;
        continue;
      } else if (capturing) {
        break;
      }
    }

    if (capturing) {
      collected.push(line);
      if (collected.length >= 12) break;
    }
  }

  return collected;
}

/**
 * Executes the complete NLP preprocessing, entity extraction, and feature extraction pipeline.
 */
export function processResumeText(
  rawText: string,
  targetRole: TargetJobRole
): NLPProcessingOutput {
  // Step 2: Convert text to lowercase
  const lowerText = rawText.toLowerCase();

  // Step 3: Remove unnecessary special characters while keeping alphanumeric and spaces
  const cleanedForTokens = lowerText.replace(/[^a-z0-9\s+#.-]/g, ' ').replace(/\s+/g, ' ').trim();

  // Step 4: Tokenize text
  const rawTokens = tokenizer.tokenize(cleanedForTokens) || [];
  const alphaTokens = rawTokens
    .map((t) => t.toLowerCase().replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && /[a-z]/.test(t));

  // Step 5: Remove stop words
  const filteredTokens = alphaTokens.filter((t) => !stopWordsSet.has(t));

  // Step 6: Lemmatization
  const lemmatizedSample: Array<{ original: string; lemma: string }> = [];
  const seenSample = new Set<string>();
  const lemmatizedTokens: string[] = [];

  for (const token of filteredTokens) {
    const lemma = lemmatizeToken(token);
    lemmatizedTokens.push(lemma);

    if (lemma !== token && !seenSample.has(token) && lemmatizedSample.length < 18) {
      seenSample.add(token);
      lemmatizedSample.push({ original: token, lemma });
    }
  }

  // Step 7: Extract important keywords via term frequency
  const tokenFrequencies = new Map<string, number>();
  for (const token of lemmatizedTokens) {
    tokenFrequencies.set(token, (tokenFrequencies.get(token) || 0) + 1);
  }

  const topKeywords = Array.from(tokenFrequencies.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([word]) => word);

  // Step 8: Identify technical & role-specific skills
  const roleProfile = JOB_ROLE_PROFILES[targetRole];
  const candidateSkills = Array.from(
    new Set([
      ...TECHNICAL_SKILLS,
      ...roleProfile.coreSkills,
      ...roleProfile.preferredSkills,
    ])
  );
  const identifiedSkills = candidateSkills.filter((skill) =>
    containsSkillPhrase(lowerText, skill)
  );

  // Detect resume sections
  const detectedSectionConfigs = SECTION_PATTERNS.filter((sec) =>
    sec.patterns.some((rx) => rx.test(rawText))
  );
  const detectedSections = detectedSectionConfigs.map((s) => s.label);
  const detectedKeys = new Set(detectedSectionConfigs.map((s) => s.key));

  // Step 9: Identify education details
  const educationSectionLines = extractSectionLines(rawText, 'education');
  const educationDetails =
    educationSectionLines.length > 0
      ? educationSectionLines
      : rawText
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => EDUCATION_KEYWORDS.some((kw) => l.toLowerCase().includes(kw)))
          .slice(0, 6);

  // Step 10: Identify experience details
  const experienceSectionLines = extractSectionLines(rawText, 'experience');
  const experienceDetails =
    experienceSectionLines.length > 0
      ? experienceSectionLines
      : rawText
          .split('\n')
          .map((l) => l.trim())
          .filter((l) =>
            /\b(intern|engineer|developer|analyst|designer|manager|associate|consultant|20\d{2}|19\d{2})\b/i.test(
              l
            )
          )
          .slice(0, 8);

  // Step 11: Identify projects and certifications
  const projectDetails = extractSectionLines(rawText, 'projects');
  const certSectionLines = extractSectionLines(rawText, 'certifications');
  const certificationDetails =
    certSectionLines.length > 0
      ? certSectionLines
      : rawText
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => CERTIFICATION_KEYWORDS.some((kw) => l.toLowerCase().includes(kw)))
          .slice(0, 6);

  // Contact info checks
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText);
  const hasPhone = /(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(rawText);
  const hasLinkedIn = /linkedin\.com/i.test(rawText);
  const hasGitHubOrPortfolio = /(github\.com|gitlab\.com|behance\.net|dribbble\.com|portfolio)/i.test(
    rawText
  );

  // Feature Extraction
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;

  const matchedActionVerbs = ACTION_VERBS.filter((verb) =>
    containsSkillPhrase(lowerText, verb)
  );

  // Quantifiable achievements: percentages, currency amounts, multipliers, metrics with units
  const quantifiableMatches =
    rawText.match(
      /(\b\d+(\.\d+)?%|\$\s?\d+[\d,.]*[kKmMbB]?|\b\d+\+\s*(users|clients|projects|apis|endpoints|customers|students|team|members|microservices|features|bugs|tickets)|\b\d+x\b|\b\d+\s*(ms|seconds|hours|days|months|years)\b)/gi
    ) || [];

  // ATS keyword count across role ATS keywords + core/preferred skills
  const allAtsPool = Array.from(
    new Set([
      ...roleProfile.atsKeywords,
      ...roleProfile.coreSkills,
      ...roleProfile.preferredSkills,
    ])
  );
  const atsMatchedCount = allAtsPool.filter((kw) => containsSkillPhrase(lowerText, kw)).length;

  const hasEducationSection =
    detectedKeys.has('education') || educationDetails.length > 0;
  const hasExperienceSection =
    detectedKeys.has('experience') || experienceDetails.length >= 2;
  const hasProjectsSection =
    detectedKeys.has('projects') || projectDetails.length > 0;
  const hasCertificationsSection =
    detectedKeys.has('certifications') || certificationDetails.length > 0;

  const features: ExtractedFeatures = {
    wordCount,
    sectionCount: detectedSections.length,
    actionVerbCount: matchedActionVerbs.length,
    quantifiableAchievementCount: quantifiableMatches.length,
    technicalSkillCount: identifiedSkills.length,
    atsKeywordCount: atsMatchedCount,
    hasEducationSection,
    hasExperienceSection,
    hasProjectsSection,
    hasCertificationsSection,
  };

  const nlpDetails: NLPAnalysisDetails = {
    rawTextLength: rawText.length,
    normalizedPreview: cleanedForTokens.slice(0, 420) + (cleanedForTokens.length > 420 ? '...' : ''),
    totalTokens: alphaTokens.length,
    filteredTokensCount: filteredTokens.length,
    lemmatizedSample,
    topKeywords,
    identifiedSkills,
    educationDetails,
    experienceDetails,
    projectDetails,
    certificationDetails,
    detectedSections,
    contactInfo: {
      hasEmail,
      hasPhone,
      hasLinkedIn,
      hasGitHubOrPortfolio,
    },
  };

  return {
    nlpDetails,
    features,
    lemmatizedTokens,
    tokenFrequencies,
  };
}
