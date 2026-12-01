import React from 'react';
import { Award, CheckCircle2, Cpu, Layers, Sparkles } from 'lucide-react';
import { APP_INFO } from '../utils/constants';

const TECH_STACK = [
  'TypeScript',
  'React',
  'Node.js',
  'NLP',
  'Machine Learning',
  'Analytics',
];

const WORKFLOW_STEPS = [
  '1. Document Upload & Extraction: Parses PDF, DOCX, and TXT resumes into clean text.',
  '2. NLP Preprocessing: Lowercasing, character normalization, tokenization, stop-word filtering, and lemmatization.',
  '3. Feature & Entity Extraction: Extracts word count, section count, action verbs, quantified achievements, skills, education, experience, projects, and certifications.',
  '4. Weighted Resume Scoring: Evaluates Content Quality (30%), Keyword Optimization (20%), Experience (20%), Formatting (15%), and ATS Compatibility (15%).',
  '5. Machine Learning Classification: Runs an independent Random Forest Classifier trained on synthetic benchmark feature vectors with holdout accuracy/F1 metrics.',
  '6. ATS, Industry Fit & Reporting: Audits ATS readiness, calculates keyword density, generates feedback, and exports PDF/JSON reports.',
];

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-7 text-white shadow-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Internship Project Documentation
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold">{APP_INFO.projectName}</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
          <div className="bg-white/10 rounded-xl p-3 border border-white/15">
            <div className="text-blue-100 text-xs">Task ID</div>
            <div className="font-bold mt-0.5">{APP_INFO.taskId}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3 border border-white/15 sm:col-span-2">
            <div className="text-blue-100 text-xs">Domain</div>
            <div className="font-bold mt-0.5">{APP_INFO.domain}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            Project Objectives
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            ResumeAI automates initial resume screening and candidate self-assessment by combining
            deterministic NLP feature extraction, transparent multi-criteria scoring, estimated ATS
            compatibility checks, and role-specific keyword gap analysis.
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pt-1">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Provide objective, reproducible resume scores and letter grades (A+ to D).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Highlight missing technical skills and role-specific ATS keywords.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Deliver exportable PDF, JSON, and printable evaluation reports.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600" />
            Core Technology Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {TECH_STACK.map((tech) => (
              <span
                key={tech}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs sm:text-sm font-semibold"
              >
                {tech}
              </span>
            ))}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Built strictly in TypeScript across frontend (React, Vite, Tailwind CSS, Recharts,
            Axios, jsPDF) and backend (Node.js, Express, pdf-parse, mammoth, natural, compromise,
            ml-random-forest).
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-600" />
          End-to-End Processing Workflow
        </h3>
        <div className="space-y-2.5">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 font-medium"
            >
              {step}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
