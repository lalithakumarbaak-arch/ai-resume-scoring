import React from 'react';
import { CheckCircle2, Hash, Tag, XCircle } from 'lucide-react';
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
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { ProgressBar } from '../components/ProgressBar';
import { useAnalysis } from '../hooks/useAnalysisContext';

export const KeywordAnalysisPage: React.FC = () => {
  const { currentAnalysis } = useAnalysis();

  if (!currentAnalysis) {
    return (
      <EmptyAnalysisState
        title="No Resume Selected for Keyword Analysis"
        description="Analyze a resume first to view keyword frequency, keyword density percentages, and target-role keyword comparison."
      />
    );
  }

  const { keywordAnalysis, filename, targetRole } = currentAnalysis;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Keyword Density Analysis</h2>
        <p className="text-sm text-slate-500">
          Frequency, density, and target-role keyword comparison for{' '}
          <strong className="text-slate-700">{filename}</strong> ({targetRole})
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <div className="text-xs font-semibold text-slate-500 uppercase">Significant Tokens</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {keywordAnalysis.totalSignificantWords}
          </div>
          <div className="text-xs text-slate-500 mt-1">After stop-word filtering &amp; lemmatization</div>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <div className="text-xs font-semibold text-slate-500 uppercase">Unique Keywords</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {keywordAnalysis.uniqueKeywordsCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Distinct lemmatized terms</div>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-2">
          <div className="text-xs font-semibold text-slate-500 uppercase">
            Target Role Match Rate
          </div>
          <ProgressBar
            value={keywordAnalysis.roleKeywordMatchRate}
            rightText={`${keywordAnalysis.roleKeywordMatchRate}%`}
          />
          <div className="text-xs text-slate-500">
            {keywordAnalysis.matchedRoleKeywords.length} matched /{' '}
            {keywordAnalysis.missingRoleKeywords.length} missing
          </div>
        </div>
      </div>

      {/* Keyword Distribution Chart */}
      <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Top Keyword Frequency Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Blue bars indicate keywords directly aligned with {targetRole}
            </p>
          </div>
          <Hash className="w-5 h-5 text-blue-600" />
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={keywordAnalysis.topKeywords}
              margin={{ top: 10, right: 16, left: -12, bottom: 32 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="keyword"
                angle={-30}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11, fill: '#475569' }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" name="Occurrences" radius={[6, 6, 0, 0]}>
                {keywordAnalysis.topKeywords.map((item) => (
                  <Cell
                    key={item.keyword}
                    fill={item.isRoleRelevant ? '#2563eb' : '#93c5fd'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Keyword Density Table */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-blue-100 flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-600" />
          <h3 className="text-base font-bold text-slate-900">Keyword Frequency &amp; Density</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-blue-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-blue-100">
                <th className="py-3 px-5">Keyword (Lemma)</th>
                <th className="py-3 px-4">Frequency</th>
                <th className="py-3 px-4">Keyword Density (%)</th>
                <th className="py-3 px-5">Role Relevance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {keywordAnalysis.topKeywords.map((item) => (
                <tr key={item.keyword} className="hover:bg-blue-50/30">
                  <td className="py-3 px-5 font-semibold text-slate-800">{item.keyword}</td>
                  <td className="py-3 px-4 text-slate-700">{item.count}</td>
                  <td className="py-3 px-4 font-medium text-slate-700">{item.densityPercent}%</td>
                  <td className="py-3 px-5">
                    {item.isRoleRelevant ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                        Target Role Match
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">
                        General Term
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Matched vs Missing Job-Related Keywords */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-card space-y-3">
          <h3 className="text-base font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Matched {targetRole} Keywords ({keywordAnalysis.matchedRoleKeywords.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {keywordAnalysis.matchedRoleKeywords.length > 0 ? (
              keywordAnalysis.matchedRoleKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium"
                >
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">No role keywords matched.</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-rose-200 p-5 shadow-card space-y-3">
          <h3 className="text-base font-bold text-rose-800 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-rose-600" />
            Missing {targetRole} Keywords ({keywordAnalysis.missingRoleKeywords.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {keywordAnalysis.missingRoleKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
