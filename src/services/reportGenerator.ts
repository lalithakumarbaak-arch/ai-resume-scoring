import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ResumeAnalysisResult } from '../types/resume';
import { APP_INFO } from '../utils/constants';
import { formatDate, formatFileSize } from '../utils/formatters';

/**
 * Downloads the complete analysis report as a formatted JSON file.
 */
export function downloadJsonReport(analysis: ResumeAnalysisResult): void {
  const payload = {
    project: APP_INFO.projectName,
    taskId: APP_INFO.taskId,
    generatedAt: new Date().toISOString(),
    ...analysis,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const baseName = analysis.filename.replace(/\.[^/.]+$/, '');
  anchor.href = url;
  anchor.download = `${baseName}-ResumeAI-Report.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a structured multi-section PDF scoring report.
 */
export function downloadPdfReport(analysis: ResumeAnalysisResult): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 82, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`${APP_INFO.appName} — ${APP_INFO.projectName}`, 40, 34);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Internship Project ID: ${APP_INFO.taskId}   |   Domain: ${APP_INFO.domain}`,
    40,
    54
  );
  doc.text(`Generated: ${formatDate(analysis.analyzedAt)}`, 40, 69);

  // Resume Summary Block
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Resume Evaluation Summary', 40, 110);

  autoTable(doc, {
    startY: 120,
    theme: 'grid',
    headStyles: { fillColor: [239, 246, 255], textColor: [30, 58, 138], fontStyle: 'bold' },
    styles: { fontSize: 9.5, cellPadding: 6 },
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Filename', analysis.filename, 'File Size', formatFileSize(analysis.fileSizeBytes)],
      ['Target Job Role', analysis.targetRole, 'Overall Score', `${analysis.overallScore} / 100`],
      ['Performance Grade', analysis.grade, 'ATS Compatibility', `${analysis.atsCompatibility.score} / 100`],
      [
        'ML Quality Prediction',
        `${analysis.mlClassification.predictedCategory} (${analysis.mlClassification.confidence}%)`,
        'Role Suitability',
        `${analysis.industryAnalysis.roleSuitabilityScore}%`,
      ],
    ],
  });

  // Category Scores
  const afterSummaryY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Weighted Category Breakdown', 40, afterSummaryY);

  const categories = Object.values(analysis.categoryScores);
  autoTable(doc, {
    startY: afterSummaryY + 8,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
    styles: { fontSize: 9, cellPadding: 5 },
    head: [['Category', 'Weight', 'Score (/100)', 'Contribution', 'Notes']],
    body: categories.map((c) => [
      c.name,
      `${c.weight}%`,
      String(c.score),
      String(c.weightedContribution),
      c.explanation,
    ]),
  });

  // Extracted Features
  const afterCatY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Extracted Resume Features', 40, afterCatY);

  autoTable(doc, {
    startY: afterCatY + 8,
    theme: 'grid',
    headStyles: { fillColor: [239, 246, 255], textColor: [30, 58, 138] },
    styles: { fontSize: 9, cellPadding: 5 },
    head: [['Feature', 'Value', 'Section Presence', 'Detected']],
    body: [
      ['Total Word Count', String(analysis.features.wordCount), 'Education Section', analysis.features.hasEducationSection ? 'Yes' : 'No'],
      ['Section Count', String(analysis.features.sectionCount), 'Experience Section', analysis.features.hasExperienceSection ? 'Yes' : 'No'],
      ['Action Verb Count', String(analysis.features.actionVerbCount), 'Projects Section', analysis.features.hasProjectsSection ? 'Yes' : 'No'],
      ['Quantifiable Achievements', String(analysis.features.quantifiableAchievementCount), 'Certifications Section', analysis.features.hasCertificationsSection ? 'Yes' : 'No'],
      ['Technical Skill Count', String(analysis.features.technicalSkillCount), 'ATS Keyword Count', String(analysis.features.atsKeywordCount)],
    ],
  });

  // ATS & Keyword Analysis
  doc.addPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('4. Estimated ATS Compatibility & Keyword Analysis', 40, 46);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(71, 85, 105);
  const disclaimerLines = doc.splitTextToSize(analysis.atsCompatibility.disclaimer, pageWidth - 80);
  doc.text(disclaimerLines, 40, 62);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');

  autoTable(doc, {
    startY: 88,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
    styles: { fontSize: 9, cellPadding: 5 },
    head: [['ATS Check', 'Status', 'Details']],
    body: [
      ...analysis.atsCompatibility.passedChecks.map((c) => [c.label, 'PASS', c.details]),
      ...analysis.atsCompatibility.failedChecks.map((c) => [c.label, 'FAIL', c.details]),
    ],
  });

  const afterAtsY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('5. Top Keywords & Missing Role Keywords', 40, afterAtsY);

  autoTable(doc, {
    startY: afterAtsY + 8,
    theme: 'grid',
    headStyles: { fillColor: [239, 246, 255], textColor: [30, 58, 138] },
    styles: { fontSize: 9, cellPadding: 5 },
    head: [['Category', 'Items']],
    body: [
      ['Identified Skills', analysis.nlpDetails.identifiedSkills.join(', ') || 'None detected'],
      [
        'Top Frequent Keywords',
        analysis.keywordAnalysis.topKeywords
          .slice(0, 10)
          .map((k) => `${k.keyword} (${k.count}, ${k.densityPercent}%)`)
          .join(', ') || 'None',
      ],
      [
        `Missing ${analysis.targetRole} Keywords`,
        analysis.keywordAnalysis.missingRoleKeywords.slice(0, 12).join(', ') || 'None',
      ],
    ],
  });

  // Feedback & Recommendations
  const afterKwY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('6. Feedback & Improvement Recommendations', 40, afterKwY);

  autoTable(doc, {
    startY: afterKwY + 8,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255] },
    styles: { fontSize: 9, cellPadding: 5 },
    head: [['Area', 'Recommendations']],
    body: [
      ['Overall Assessment', `${analysis.feedback.overallTier}: ${analysis.feedback.summary}`],
      ['Content Quality', analysis.feedback.contentSuggestions.join(' ')],
      ['Keywords', analysis.feedback.keywordSuggestions.join(' ')],
      ['Formatting', analysis.feedback.formattingSuggestions.join(' ')],
      ['Experience', analysis.feedback.experienceSuggestions.join(' ')],
      ['ATS Compatibility', analysis.feedback.atsSuggestions.join(' ')],
    ],
  });

  const baseName = analysis.filename.replace(/\.[^/.]+$/, '');
  doc.save(`${baseName}-ResumeAI-Report.pdf`);
}
