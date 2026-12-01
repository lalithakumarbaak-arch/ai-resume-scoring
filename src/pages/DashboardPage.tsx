import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { useAnalysis } from '../hooks/useAnalysisContext';
import { formatDate, getGradeBadgeClass, getMLBadgeClass } from '../utils/formatters';

const GRADE_COLORS = ['#059669', '#10b981', '#2563eb', '#3b82f6', '#f59e0b', '#ef4444'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { dashboardStats, loading, error, refreshData, loadAnalysisById } = useAnalysis();

  const stats = dashboardStats ?? {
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

  const nonZeroGrades = stats.gradeDistribution.filter((g) => g.count > 0);

  const handleOpenDetails = async (id: string) => {
    const loaded = await loadAnalysisById(id);
    if (loaded) {
      navigate('/analysis');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Analytics Dashboard</h2>
          <p className="text-sm text-slate-500">
            Live metrics aggregated from all analyzed resumes in storage.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
          >
            <Upload className="w-4 h-4" />
            Quick Upload Resume
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Resumes Analyzed"
          value={stats.totalResumesAnalyzed}
          subtitle={`Avg ATS Score: ${stats.averageAtsScore}/100`}
          icon={FileCheck2}
          tone="blue"
        />
        <StatCard
          title="Average Resume Score"
          value={`${stats.averageScore}/100`}
          subtitle="Weighted 5-criteria average"
          icon={TrendingUp}
          tone="indigo"
        />
        <StatCard
          title="Excellent Resumes"
          value={stats.excellentResumes}
          subtitle="Score 80 or above (A / A+)"
          icon={Award}
          tone="emerald"
        />
        <StatCard
          title="Needs Improvement"
          value={stats.needsImprovementResumes}
          subtitle="Score below 60 (C / D)"
          icon={AlertTriangle}
          tone="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resume Score Distribution Chart */}
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Resume Score Distribution</h3>
              <p className="text-xs text-slate-500">Count of analyzed resumes across score ranges</p>
            </div>
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.scoreDistribution} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#bfdbfe',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Resumes" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resume Grade Distribution */}
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Resume Grade Distribution</h3>
              <p className="text-xs text-slate-500">Performance grades (A+ through D)</p>
            </div>
            <Award className="w-5 h-5 text-blue-600" />
          </div>
          {nonZeroGrades.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400">
              <p className="text-sm font-medium">No grade data yet</p>
              <p className="text-xs mt-1">Analyze your first resume to populate this chart.</p>
            </div>
          ) : (
            <div className="h-64 w-full flex flex-col sm:flex-row items-center">
              <div className="w-full sm:w-2/3 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nonZeroGrades}
                      dataKey="count"
                      nameKey="grade"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={4}
                    >
                      {nonZeroGrades.map((entry, idx) => (
                        <Cell
                          key={entry.grade}
                          fill={GRADE_COLORS[idx % GRADE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-1/3 space-y-1.5 px-2">
                {stats.gradeDistribution.map((item, idx) => (
                  <div key={item.grade} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: GRADE_COLORS[idx % GRADE_COLORS.length] }}
                      />
                      Grade {item.grade}
                    </span>
                    <span className="font-bold text-slate-900">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Resume Analysis Table */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-blue-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Resume Analysis</h3>
            <p className="text-xs text-slate-500">Click any record to open its full scoring report.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View All History →
          </button>
        </div>

        {stats.recentAnalyses.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              No resumes have been analyzed yet.
            </p>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload First Resume
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-blue-100">
                  <th className="py-3 px-5">Filename</th>
                  <th className="py-3 px-4">Target Role</th>
                  <th className="py-3 px-4">Overall Score</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">ATS Score</th>
                  <th className="py-3 px-4">ML Tier</th>
                  <th className="py-3 px-4">Analyzed</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {stats.recentAnalyses.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-slate-800 max-w-[200px] truncate">
                      {item.filename}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">{item.targetRole}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {item.overallScore}/100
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
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {item.atsScore}/100
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${getMLBadgeClass(
                          item.mlCategory
                        )}`}
                      >
                        {item.mlCategory}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(item.analyzedAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => void handleOpenDetails(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Report <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
