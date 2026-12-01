import React from 'react';
import { Download, FileJson, Printer } from 'lucide-react';
import { ResumeAnalysisResult } from '../types/resume';
import { downloadJsonReport, downloadPdfReport } from '../services/reportGenerator';

interface ReportActionsProps {
  analysis: ResumeAnalysisResult;
}

export const ReportActions: React.FC<ReportActionsProps> = ({ analysis }) => {
  return (
    <div className="flex flex-wrap items-center gap-2.5 no-print">
      <button
        type="button"
        onClick={() => downloadPdfReport(analysis)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
      >
        <Download className="w-4 h-4" />
        Download PDF Report
      </button>
      <button
        type="button"
        onClick={() => downloadJsonReport(analysis)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 text-xs sm:text-sm font-semibold transition-colors"
      >
        <FileJson className="w-4 h-4" />
        Download JSON Report
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
      >
        <Printer className="w-4 h-4" />
        Print Report
      </button>
    </div>
  );
};
