import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  FileSearch,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react';
import { APP_INFO, TARGET_JOB_ROLES } from '../utils/constants';
import { useAnalysis } from '../hooks/useAnalysisContext';

const FEATURES = [
  {
    icon: FileSearch,
    title: 'Multi-Format Resume Parsing',
    desc: 'Extract clean text from PDF, DOCX, and TXT resumes with instant preview and validation.',
  },
  {
    icon: Cpu,
    title: '11-Step NLP Pipeline',
    desc: 'Lowercasing, tokenization, stop-word filtering, lemmatization, skill & entity extraction.',
  },
  {
    icon: BrainCircuit,
    title: 'Random Forest ML Classifier',
    desc: 'Independent machine learning quality classification with transparent evaluation metrics.',
  },
  {
    icon: ShieldCheck,
    title: 'Estimated ATS Checker',
    desc: 'Audits headings, contact info, formatting, and role keywords to surface parsing risks.',
  },
  {
    icon: Target,
    title: 'Industry & Role Fit',
    desc: 'Matches skills and keywords against 8 specialized tech and analyst job roles.',
  },
  {
    icon: FileText,
    title: 'PDF & JSON Reporting',
    desc: 'Export comprehensive scoring reports with charts, metrics, and tailored recommendations.',
  },
];

const SCORING_WEIGHTS = [
  { name: 'Content Quality', weight: '30%', desc: 'Word depth, action verbs, quantified achievements & skills' },
  { name: 'Keyword Optimization', weight: '20%', desc: 'Target-role keyword match rate and ATS terms' },
  { name: 'Experience', weight: '20%', desc: 'Work/internships, projects, education & certifications' },
  { name: 'Formatting', weight: '15%', desc: 'Standard sections, bullet structure & contact details' },
  { name: 'ATS Compatibility', weight: '15%', desc: 'Estimated parser friendliness and structural checks' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { dashboardStats } = useAnalysis();

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-7 sm:p-11 shadow-lg">
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            Internship Project — {APP_INFO.taskId} • {APP_INFO.domain}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Intelligent Resume Scoring, ATS Auditing &amp; Skill Gap Analysis
          </h1>
          <p className="text-blue-100 text-sm sm:text-base leading-relaxed max-w-2xl">
            {APP_INFO.appName} combines an end-to-end NLP preprocessing pipeline, transparent
            weighted scoring, a Random Forest quality classifier, and target-role keyword analytics
            to help candidates build recruiter-ready resumes.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-sm font-bold transition-all shadow-sm"
            >
              <Upload className="w-4 h-4" />
              Analyze a Resume
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-500/30 hover:bg-blue-500/40 border border-white/25 text-white text-sm font-semibold transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              Open Dashboard ({dashboardStats?.totalResumesAnalyzed ?? 0} Analyzed)
            </button>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Platform Capabilities</h2>
            <p className="text-sm text-slate-500">
              Real-time parsing, NLP feature extraction, and ML evaluation — no dummy scores.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card hover:shadow-card-hover transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-3.5">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">{title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring Criteria & Target Roles */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card">
          <div className="flex items-center gap-2.5 mb-4">
            <Layers className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Transparent Scoring Weights</h2>
          </div>
          <div className="space-y-3">
            {SCORING_WEIGHTS.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-blue-50/50 border border-blue-100"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-600">{item.desc}</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold shrink-0">
                  {item.weight}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <Target className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Supported Industry Roles</h2>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Select a target role during upload to benchmark your resume against curated core
              skills, preferred technologies, and domain ATS keywords.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TARGET_JOB_ROLES.map((role) => (
                <div
                  key={role}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Ready to benchmark your resume?</span>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Start Analysis <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
