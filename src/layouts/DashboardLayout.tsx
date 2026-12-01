import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CheckSquare,
  FileSearch,
  FileText,
  History,
  Home,
  Info,
  Menu,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysisContext';
import { APP_INFO } from '../utils/constants';
import { getGradeBadgeClass } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { to: '/analysis', label: 'Detailed Analysis', icon: Award },
  { to: '/ats-checker', label: 'ATS Checker', icon: CheckSquare },
  { to: '/keywords', label: 'Keyword Analysis', icon: Tag },
  { to: '/history', label: 'Resume History', icon: History },
  { to: '/about', label: 'About Project', icon: Info },
];

export const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentAnalysis } = useAnalysis();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-blue-100 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-blue-100 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center border border-white/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-base leading-tight tracking-tight">
                {APP_INFO.appName}
              </div>
              <div className="text-[11px] text-blue-100 font-medium">{APP_INFO.taskId}</div>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/15"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-blue-100 bg-blue-50/40">
          <div className="text-xs font-semibold text-blue-900 mb-1">Quick Action</div>
          <p className="text-xs text-slate-600 mb-3">
            Upload a PDF, DOCX, or TXT resume for instant NLP & ML evaluation.
          </p>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              navigate('/analyzer');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            Analyze Resume
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-blue-100 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-semibold text-slate-800">
                {APP_INFO.projectName}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Internship Project — {APP_INFO.taskId} • NLP & Machine Learning Resume Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentAnalysis ? (
              <button
                type="button"
                onClick={() => navigate('/analysis')}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors"
                title="View active resume analysis"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-medium text-slate-700 max-w-[130px] sm:max-w-[200px] truncate">
                  {currentAnalysis.filename}
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${getGradeBadgeClass(
                    currentAnalysis.grade
                  )}`}
                >
                  {currentAnalysis.overallScore}/100 ({currentAnalysis.grade})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/analyzer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Resume
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
