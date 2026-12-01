import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  Info,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CircularProgress } from '../components/CircularProgress';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { ReportActions } from '../components/ReportActions';
import { useAnalysis } from '../hooks/useAnalysisContext';

export const AtsCheckerPage: React.FC = () => {
  const { currentAnalysis } = useAnalysis();

  if (!currentAnalysis) {
    return (
      <EmptyAnalysisState
        title="No Resume Selected for ATS Audit"
        description="Upload and analyze a resume first, or load a previous analysis from Resume History to inspect estimated ATS compatibility."
      />
    );
  }

  const { atsCompatibility, filename, targetRole } = currentAnalysis;

  const chartData = [
    { name: 'Passed Checks', count: atsCompatibility.passedChecks.length, color: '#10b981' },
    { name: 'Failed Checks', count: atsCompatibility.failedChecks.length, color: '#ef4444' },
    { name: 'Missing Sections', count: atsCompatibility.missingSections.length, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">ATS Compatibility Checker</h2>
          <p className="text-sm text-slate-500">
            Structural and keyword audit for <strong className="text-slate-700">{filename}</strong>{' '}
            ({targetRole})
          </p>
        </div>
        <ReportActions analysis={currentAnalysis} />
      </div>

      {/* Explicit Disclaimer */}
      <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs sm:text-sm flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Important Note: </span>
          {atsCompatibility.disclaimer}
        </div>
      </div>

      {/* Score + Chart Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 p-6 shadow-card flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
            <ShieldCheck className="w-4 h-4" />
            Estimated ATS Score
          </div>
          <CircularProgress
            value={atsCompatibility.score}
            size={148}
            strokeWidth={12}
            label={`${atsCompatibility.passedChecks.length} of ${
              atsCompatibility.passedChecks.length + atsCompatibility.failedChecks.length
            } Checks Passed`}
          />
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            ATS Compatibility Breakdown Chart
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Comparison of passed structural checks, failed checks, and missing standard sections
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Passed & Failed Checks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-card space-y-3">
          <h3 className="text-base font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Passed Checks ({atsCompatibility.passedChecks.length})
          </h3>
          <div className="space-y-2.5">
            {atsCompatibility.passedChecks.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100"
              >
                <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-600 mt-0.5">{item.details}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-rose-200 p-5 shadow-card space-y-3">
          <h3 className="text-base font-bold text-rose-800 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-rose-600" />
            Failed Checks ({atsCompatibility.failedChecks.length})
          </h3>
          {atsCompatibility.failedChecks.length === 0 ? (
            <div className="p-6 text-center text-sm text-emerald-700 bg-emerald-50/40 rounded-xl">
              All core ATS structural checks passed!
            </div>
          ) : (
            <div className="space-y-2.5">
              {atsCompatibility.failedChecks.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-100"
                >
                  <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{item.details}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Missing Keywords, Formatting Warnings & Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Missing Target Role Keywords</h3>
          {atsCompatibility.missingKeywords.length === 0 ? (
            <p className="text-xs text-emerald-700">Great coverage! No missing core keywords.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {atsCompatibility.missingKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <FileWarning className="w-4 h-4 text-amber-600" />
            Formatting &amp; Structure Warnings
          </h3>
          {atsCompatibility.formattingWarnings.length === 0 ? (
            <p className="text-xs text-emerald-700">No formatting issues detected.</p>
          ) : (
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {atsCompatibility.formattingWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-blue-600" />
            Improvement Suggestions
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
            {atsCompatibility.suggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
