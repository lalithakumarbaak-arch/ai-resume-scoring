import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ExternalLink,
  History,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysisContext';
import { formatDate, formatFileSize, getGradeBadgeClass } from '../utils/formatters';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { history, loadAnalysisById, deleteRecord, clearHistory, loading } = useAnalysis();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleOpen = async (id: string) => {
    const record = await loadAnalysisById(id);
    if (record) {
      navigate('/analysis');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Resume Scoring History</h2>
          <p className="text-sm text-slate-500">
            Stored in backend JSON storage. Re-open detailed reports or manage past records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {history.length > 0 && (
            <>
              {confirmClear ? (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-rose-700">Clear all?</span>
                  <button
                    type="button"
                    onClick={() => {
                      void clearHistory();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear History
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Upload className="w-4 h-4" />
            New Analysis
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-card overflow-hidden">
        {history.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {loading ? 'Loading history...' : 'No Scoring History Yet'}
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Once you upload and analyze a resume, it will appear here so you can reopen its
              detailed report, ATS audit, or export PDF/JSON reports.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-blue-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-blue-100">
                  <th className="py-3.5 px-5">Resume Filename</th>
                  <th className="py-3.5 px-4">Date Analyzed</th>
                  <th className="py-3.5 px-4">Overall Score</th>
                  <th className="py-3.5 px-4">Grade</th>
                  <th className="py-3.5 px-4">Target Job Role</th>
                  <th className="py-3.5 px-4">ATS Score</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-900 max-w-[220px] truncate">
                        {item.filename}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatFileSize(item.fileSizeBytes)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {formatDate(item.analyzedAt)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {item.overallScore} / 100
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${getGradeBadgeClass(
                          item.grade
                        )}`}
                      >
                        {item.grade}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      {item.targetRole}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {item.atsScore} / 100
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleOpen(item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors"
                        >
                          Open Report <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteRecord(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label={`Delete ${item.filename}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <AlertTriangle className="w-4 h-4 text-blue-500" />
          <span>
            Deleting records updates your Dashboard statistics immediately from JSON persistence.
          </span>
        </div>
      )}
    </div>
  );
};
