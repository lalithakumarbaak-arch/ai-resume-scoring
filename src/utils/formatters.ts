import { MLQualityCategory, ResumeGrade } from '../types/resume';

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getGradeBadgeClass(grade: ResumeGrade): string {
  switch (grade) {
    case 'A+':
    case 'A':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'B+':
    case 'B':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'C':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}

export function getMLBadgeClass(category: MLQualityCategory): string {
  switch (category) {
    case 'Excellent':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Average':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
}

export function getScoreStrokeColor(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#2563eb';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
}

export function getScoreTextClass(score: number): string {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 60) return 'text-blue-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-rose-600';
}
