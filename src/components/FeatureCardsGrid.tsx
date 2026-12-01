import React from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  KeyRound,
  Layers,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import { ExtractedFeatures } from '../types/resume';

interface FeatureCardsGridProps {
  features: ExtractedFeatures;
}

export const FeatureCardsGrid: React.FC<FeatureCardsGridProps> = ({ features }) => {
  const numericCards = [
    { label: 'Total Word Count', value: features.wordCount, icon: FileText },
    { label: 'Resume Section Count', value: features.sectionCount, icon: Layers },
    { label: 'Action Verb Count', value: features.actionVerbCount, icon: Zap },
    {
      label: 'Quantifiable Achievements',
      value: features.quantifiableAchievementCount,
      icon: TrendingUp,
    },
    { label: 'Technical Skill Count', value: features.technicalSkillCount, icon: Code2 },
    { label: 'ATS Keyword Count', value: features.atsKeywordCount, icon: KeyRound },
  ];

  const sectionCards = [
    {
      label: 'Education Section',
      present: features.hasEducationSection,
      icon: GraduationCap,
    },
    {
      label: 'Experience Section',
      present: features.hasExperienceSection,
      icon: Briefcase,
    },
    {
      label: 'Projects Section',
      present: features.hasProjectsSection,
      icon: FolderGit2,
    },
    {
      label: 'Certifications Section',
      present: features.hasCertificationsSection,
      icon: Award,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {numericCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-blue-100 p-4 shadow-card flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">{label}</span>
              <Icon className="w-4 h-4 text-blue-600 shrink-0" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {sectionCards.map(({ label, present, icon: Icon }) => (
          <div
            key={label}
            className={`rounded-xl border p-4 flex items-center justify-between shadow-card ${
              present
                ? 'bg-emerald-50/50 border-emerald-200'
                : 'bg-rose-50/50 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Icon
                className={`w-4 h-4 ${present ? 'text-emerald-600' : 'text-rose-500'}`}
              />
              <span className="text-xs font-semibold text-slate-800">{label}</span>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold ${
                present ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {present ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Present
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" /> Missing
                </>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
