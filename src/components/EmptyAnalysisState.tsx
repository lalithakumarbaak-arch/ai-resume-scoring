import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch, History, Upload } from 'lucide-react';

interface EmptyAnalysisStateProps {
  title?: string;
  description?: string;
}

export const EmptyAnalysisState: React.FC<EmptyAnalysisStateProps> = ({
  title = 'No Resume Analyzed Yet',
  description = 'Upload a PDF, DOCX, or TXT resume in the Resume Analyzer to view real NLP extraction, ATS checks, keyword density, and scoring reports.',
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl border border-blue-100 p-8 sm:p-12 text-center shadow-card max-w-2xl mx-auto my-6">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4">
        <FileSearch className="w-7 h-7" />
      </div>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/analyzer')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-xs"
        >
          <Upload className="w-4 h-4" />
          Go to Resume Analyzer
        </button>
        <button
          type="button"
          onClick={() => navigate('/history')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold transition-colors"
        >
          <History className="w-4 h-4" />
          Check Resume History
        </button>
      </div>
    </div>
  );
};
