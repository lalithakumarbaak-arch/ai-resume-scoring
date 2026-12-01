import { JOB_ROLE_PROFILES } from '../data/jobRoles';
import {
  ATSCheckItem,
  ATSCompatibilityResult,
  ExtractedFeatures,
  NLPAnalysisDetails,
  TargetJobRole,
} from '../types/resume';
import { containsSkillPhrase } from '../utils/nlpProcessor';

/**
 * Evaluates estimated ATS compatibility using structural, contact, section, and keyword checks.
 */
export function evaluateATSCompatibility(
  rawText: string,
  features: ExtractedFeatures,
  nlpDetails: NLPAnalysisDetails,
  targetRole: TargetJobRole
): ATSCompatibilityResult {
  const lowerText = rawText.toLowerCase();
  const roleProfile = JOB_ROLE_PROFILES[targetRole];

  const checks: ATSCheckItem[] = [];

  // 1. Contact information
  const hasContact = nlpDetails.contactInfo.hasEmail && nlpDetails.contactInfo.hasPhone;
  checks.push({
    id: 'contact-info',
    label: 'Contact Information (Email & Phone)',
    passed: hasContact,
    details: hasContact
      ? 'Detected both email address and phone number.'
      : `Missing ${!nlpDetails.contactInfo.hasEmail ? 'email address' : ''}${
          !nlpDetails.contactInfo.hasEmail && !nlpDetails.contactInfo.hasPhone ? ' and ' : ''
        }${!nlpDetails.contactInfo.hasPhone ? 'phone number' : ''}.`,
  });

  // 2. Standard section headings
  const hasStandardHeadings = features.sectionCount >= 3;
  checks.push({
    id: 'standard-headings',
    label: 'Standard Section Headings',
    passed: hasStandardHeadings,
    details: hasStandardHeadings
      ? `Found ${features.sectionCount} standard sections (${nlpDetails.detectedSections.join(', ')}).`
      : `Only ${features.sectionCount} standard section heading(s) detected. Aim for at least 4 clear headings.`,
  });

  // 3. Skills section
  const hasSkillsSection =
    nlpDetails.detectedSections.some((s) => s.toLowerCase().includes('skills')) ||
    features.technicalSkillCount >= 4;
  checks.push({
    id: 'skills-section',
    label: 'Skills Section & Technical Inventory',
    passed: hasSkillsSection,
    details: hasSkillsSection
      ? `Identified ${features.technicalSkillCount} technical/domain skills.`
      : 'No clear Skills section or insufficient technical skills detected.',
  });

  // 4. Education section
  checks.push({
    id: 'education-section',
    label: 'Education Section Presence',
    passed: features.hasEducationSection,
    details: features.hasEducationSection
      ? 'Education background details detected.'
      : 'Education section or degree details were not clearly detected.',
  });

  // 5. Experience or Projects section
  const hasExpOrProjects = features.hasExperienceSection || features.hasProjectsSection;
  checks.push({
    id: 'experience-section',
    label: 'Experience / Projects Section',
    passed: hasExpOrProjects,
    details: features.hasExperienceSection
      ? 'Work/internship experience section detected.'
      : features.hasProjectsSection
        ? 'Projects section detected (consider adding formal experience/internships as well).'
        : 'Neither Experience nor Projects section was clearly detected.',
  });

  // 6. Keyword optimization for target role
  const roleKeywordsPool = Array.from(
    new Set([...roleProfile.coreSkills, ...roleProfile.atsKeywords])
  );
  const matchedKeywords = roleKeywordsPool.filter((kw) => containsSkillPhrase(lowerText, kw));
  const missingKeywords = roleKeywordsPool.filter((kw) => !containsSkillPhrase(lowerText, kw));
  const keywordRatio = roleKeywordsPool.length > 0 ? matchedKeywords.length / roleKeywordsPool.length : 0;
  const keywordPassed = keywordRatio >= 0.35;

  checks.push({
    id: 'keyword-optimization',
    label: `Role Keyword Optimization (${targetRole})`,
    passed: keywordPassed,
    details: `Matched ${matchedKeywords.length} of ${roleKeywordsPool.length} core/ATS keywords (${Math.round(
      keywordRatio * 100
    )}%).`,
  });

  // 7. Readable text structure & length
  const lines = rawText.split('\n').filter((l) => l.trim().length > 0);
  const hasBullets = /[•\-*▪►]/.test(rawText);
  const reasonableLength = features.wordCount >= 180 && features.wordCount <= 1400;
  const readablePassed = lines.length >= 10 && reasonableLength;
  checks.push({
    id: 'readable-structure',
    label: 'Readable Text Structure & Length',
    passed: readablePassed,
    details: readablePassed
      ? `${features.wordCount} words across ${lines.length} structured lines${
          hasBullets ? ' with bullet points' : ''
        }.`
      : `Word count (${features.wordCount}) or line structure (${lines.length} lines) may reduce ATS readability.`,
  });

  // 8. Clean formatting (detect pipe tables, excessive symbols, or broken encoding)
  const pipeCount = (rawText.match(/\|/g) || []).length;
  const weirdCharsCount = (rawText.match(/[□■◆❖]/g) || []).length;
  const formattingClean = pipeCount < 8 && weirdCharsCount === 0;
  checks.push({
    id: 'clean-formatting',
    label: 'ATS-Safe Characters & Formatting',
    passed: formattingClean,
    details: formattingClean
      ? 'No table-pipe clutter or unreadable glyph artifacts detected.'
      : 'Detected potential table pipes or special symbol artifacts that can confuse ATS parsers.',
  });

  const passedChecks = checks.filter((c) => c.passed);
  const failedChecks = checks.filter((c) => !c.passed);

  const missingSections: string[] = [];
  if (!features.hasEducationSection) missingSections.push('Education');
  if (!features.hasExperienceSection) missingSections.push('Experience');
  if (!features.hasProjectsSection) missingSections.push('Projects');
  if (!features.hasCertificationsSection) missingSections.push('Certifications');
  if (!nlpDetails.detectedSections.some((s) => s.toLowerCase().includes('skills'))) {
    missingSections.push('Skills');
  }

  const formattingWarnings: string[] = [];
  if (pipeCount >= 8) {
    formattingWarnings.push('Multiple pipe (|) characters detected — multi-column tables may scramble ATS parsing.');
  }
  if (weirdCharsCount > 0) {
    formattingWarnings.push('Unrecognized symbol glyphs detected — replace custom icon fonts with standard bullets.');
  }
  if (!hasBullets) {
    formattingWarnings.push('Few or no bullet points detected — use standard bullet points for accomplishments.');
  }
  if (features.wordCount < 180) {
    formattingWarnings.push('Resume appears very short (< 180 words) — expand project and role descriptions.');
  } else if (features.wordCount > 1200) {
    formattingWarnings.push('Resume exceeds 1,200 words — consider tightening to 1–2 concise pages.');
  }

  const suggestions: string[] = [];
  if (!hasContact) {
    suggestions.push('Include a clearly formatted email address and phone number at the top of the resume.');
  }
  if (missingSections.length > 0) {
    suggestions.push(`Add standard section headings for: ${missingSections.join(', ')}.`);
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Incorporate relevant ${targetRole} keywords where truthful to your experience: ${missingKeywords
        .slice(0, 6)
        .join(', ')}.`
    );
  }
  if (!hasBullets) {
    suggestions.push('Format experience and project responsibilities as concise bullet points starting with action verbs.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your resume structure aligns well with common ATS parsing heuristics. Tailor keywords for each specific job description.');
  }

  // Transparent ATS score calculation out of 100
  const checkScore = (passedChecks.length / checks.length) * 70;
  const keywordBonus = Math.min(30, Math.round(keywordRatio * 35));
  const atsScore = Math.min(100, Math.round(checkScore + keywordBonus));

  return {
    score: atsScore,
    disclaimer:
      'This is an estimated ATS compatibility assessment based on standard parsing heuristics and role keywords — not a guarantee of passing any specific employer’s proprietary ATS.',
    passedChecks,
    failedChecks,
    missingKeywords: missingKeywords.slice(0, 12),
    missingSections,
    formattingWarnings,
    suggestions,
  };
}
