import fs from 'fs';
import path from 'path';
import {
  DashboardStats,
  HistorySummary,
  ResumeAnalysisResult,
  ResumeGrade,
} from '../types/resume';

const DATA_DIR = path.resolve(__dirname, '../data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

export function readAllHistory(): ResumeAnalysisResult[] {
  ensureStorage();
  try {
    const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAllHistory(records: ResumeAnalysisResult[]): void {
  ensureStorage();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

export function saveAnalysisRecord(record: ResumeAnalysisResult): ResumeAnalysisResult {
  const existing = readAllHistory();
  const updated = [record, ...existing.filter((item) => item.id !== record.id)];
  writeAllHistory(updated);
  return record;
}

export function getAnalysisById(id: string): ResumeAnalysisResult | null {
  const records = readAllHistory();
  return records.find((item) => item.id === id) || null;
}

export function getHistorySummaries(): HistorySummary[] {
  return readAllHistory().map((item) => ({
    id: item.id,
    filename: item.filename,
    fileSizeBytes: item.fileSizeBytes,
    analyzedAt: item.analyzedAt,
    overallScore: item.overallScore,
    grade: item.grade,
    targetRole: item.targetRole,
    atsScore: item.atsCompatibility.score,
    mlCategory: item.mlClassification.predictedCategory,
  }));
}

export function deleteHistoryRecord(id: string): boolean {
  const existing = readAllHistory();
  const filtered = existing.filter((item) => item.id !== id);
  if (filtered.length === existing.length) {
    return false;
  }
  writeAllHistory(filtered);
  return true;
}

export function clearAllHistory(): void {
  writeAllHistory([]);
}

export function getDashboardStats(): DashboardStats {
  const records = readAllHistory();
  const totalResumesAnalyzed = records.length;

  if (totalResumesAnalyzed === 0) {
    return {
      totalResumesAnalyzed: 0,
      averageScore: 0,
      excellentResumes: 0,
      needsImprovementResumes: 0,
      averageAtsScore: 0,
      gradeDistribution: [
        { grade: 'A+', count: 0 },
        { grade: 'A', count: 0 },
        { grade: 'B+', count: 0 },
        { grade: 'B', count: 0 },
        { grade: 'C', count: 0 },
        { grade: 'D', count: 0 },
      ],
      scoreDistribution: [
        { range: '90-100', count: 0 },
        { range: '80-89', count: 0 },
        { range: '70-79', count: 0 },
        { range: '60-69', count: 0 },
        { range: '50-59', count: 0 },
        { range: '0-49', count: 0 },
      ],
      recentAnalyses: [],
    };
  }

  const totalScore = records.reduce((sum, r) => sum + r.overallScore, 0);
  const totalAts = records.reduce((sum, r) => sum + r.atsCompatibility.score, 0);

  const excellentResumes = records.filter((r) => r.overallScore >= 80).length;
  const needsImprovementResumes = records.filter((r) => r.overallScore < 60).length;

  const gradeCounts: Record<ResumeGrade, number> = {
    'A+': 0,
    A: 0,
    'B+': 0,
    B: 0,
    C: 0,
    D: 0,
  };

  const scoreBuckets: Record<string, number> = {
    '90-100': 0,
    '80-89': 0,
    '70-79': 0,
    '60-69': 0,
    '50-59': 0,
    '0-49': 0,
  };

  for (const r of records) {
    gradeCounts[r.grade] = (gradeCounts[r.grade] || 0) + 1;

    if (r.overallScore >= 90) scoreBuckets['90-100'] += 1;
    else if (r.overallScore >= 80) scoreBuckets['80-89'] += 1;
    else if (r.overallScore >= 70) scoreBuckets['70-79'] += 1;
    else if (r.overallScore >= 60) scoreBuckets['60-69'] += 1;
    else if (r.overallScore >= 50) scoreBuckets['50-59'] += 1;
    else scoreBuckets['0-49'] += 1;
  }

  return {
    totalResumesAnalyzed,
    averageScore: Math.round(totalScore / totalResumesAnalyzed),
    excellentResumes,
    needsImprovementResumes,
    averageAtsScore: Math.round(totalAts / totalResumesAnalyzed),
    gradeDistribution: (['A+', 'A', 'B+', 'B', 'C', 'D'] as ResumeGrade[]).map((grade) => ({
      grade,
      count: gradeCounts[grade],
    })),
    scoreDistribution: Object.entries(scoreBuckets).map(([range, count]) => ({
      range,
      count,
    })),
    recentAnalyses: getHistorySummaries().slice(0, 6),
  };
}
