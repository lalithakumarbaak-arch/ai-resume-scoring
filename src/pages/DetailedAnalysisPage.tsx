import React from 'react';
import {
  Award,
  BookOpen,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Cpu,
  FolderGit2,
  Info,
  Layers,
  MessageSquare,
  Sparkles,
  Target,
  XCircle,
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
import { CircularProgress } from '../components/CircularProgress';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { FeatureCardsGrid } from '../components/FeatureCardsGrid';
import { ProgressBar } from '../components/ProgressBar';
import { ReportActions } from '../components/ReportActions';
import { useAnalysis } from '../hooks/useAnalysisContext';
import {
  formatDate,
  formatFileSize,
  getGradeBadgeClass,
  getMLBadgeClass,
} from '../utils/formatters';

const CATEGORY_COLORS = ['#2563eb', '#0284c7', '#4f46e5', '#0d9488', '#6366f1'];

export const DetailedAnalysisPage: React.FC = () => {
  const { currentAnalysis } = useAnalysis();

  if (!currentAnalysis) {
    return <EmptyAnalysisState />;
  }

  const {
    filename,
    fileSizeBytes,
    analyzedAt,
    targetRole,
    overallScore,
    grade,
    categoryScores,
    features,
    nlpDetails,
    mlClassification,
    industryAnalysis,
    feedback,
  } = currentAnalysis;

  const categoriesList = [
    categoryScores.contentQuality,
    categoryScores.keywordOptimization,
    categoryScores.formatting,
    categoryScores.experience,
    categoryScores.atsCompatibility,
  ];

  const pieData = categoriesList.map((c) => ({
    name: c.name,
    value: c.weightedContribution,
  }));

  const barData = categoriesList.map((c) => ({
    name: c.name.replace(' Optimization', ''),
    score: c.score,
    weight: c.weight,
  }));

  return (
    <div className="space-y-8">
      {/* Header & Report Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{filename}</h2>
            <span
              className={`px-3 py-0.5 rounded-full text-xs font-bold border ${getGradeBadgeClass(
                grade
              )}`}
            >
              Grade {grade}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Target Role: <span className="font-semibold text-slate-700">{targetRole}</span> • Size:{' '}
            {formatFileSize(fileSizeBytes)} • Analyzed: {formatDate(analyzedAt)}
          </p>
        </div>
        <ReportActions analysis={currentAnalysis} />
      </div>

      {/* Overall Score + Category Progress Bars + Circular Indicators */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 p-6 shadow-card flex flex-col items-center justify-center text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
            Overall Weighted Score
          </span>
          <CircularProgress
            value={overallScore}
            size={158}
            strokeWidth={12}
            label={`Performance Grade: ${grade}`}
            sublabel={feedback.overallTier}
          />
          <p className="mt-4 text-xs sm:text-sm text-slate-600 bg-blue-50/70 border border-blue-100 rounded-xl p-3">
            {feedback.summary}
          </p>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Five-Criteria Score Breakdown
              </h3>
              <p className="text-xs text-slate-500">
                Weighted sum: Content (30%) + Keywords (20%) + Experience (20%) + Formatting (15%) +
                ATS (15%)
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {categoriesList.map((cat) => (
              <div key={cat.name} className="space-y-1">
                <ProgressBar
                  value={cat.score}
                  label={`${cat.name} (${cat.weight}% weight)`}
                  rightText={`${cat.score}/100 (+${cat.weightedContribution} pts)`}
                />
                <p className="text-[11px] text-slate-500">{cat.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visualization Dashboard Row: Overall Score Pie + Category Bar */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Overall Score Contribution (Pie Chart)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Weighted points contributed by each scoring category toward {overallScore}/100
          </p>
          <div className="h-64 w-full flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-3/5 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-2/5 space-y-2 text-xs">
              {pieData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                    />
                    {entry.name}
                  </span>
                  <span className="font-bold text-slate-900">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Category-Wise Scores (Bar Chart)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Raw score out of 100 per evaluation criterion</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="score" name="Score (/100)" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Extracted Features Cards */}
      <section className="space-y-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Extracted Resume Features</h3>
          <p className="text-xs text-slate-500">
            Quantitative features extracted directly from the uploaded resume document.
          </p>
        </div>
        <FeatureCardsGrid features={features} />
      </section>

      {/* Industry-Specific Scoring & Machine Learning Classification */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Industry-Specific Fit */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider">
                <Target className="w-4 h-4" />
                Industry-Specific Scoring
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Role Fit: {industryAnalysis.targetRole}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{industryAnalysis.roleDescription}</p>
            </div>
            <CircularProgress
              value={industryAnalysis.roleSuitabilityScore}
              size={92}
              strokeWidth={8}
              label="Suitability"
            />
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs font-bold text-emerald-700 mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Matching Skills ({industryAnalysis.matchingSkills.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {industryAnalysis.matchingSkills.length > 0 ? (
                  industryAnalysis.matchingSkills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No role-specific skills detected.</span>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-rose-700 mb-1.5 flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                Missing Role Skills ({industryAnalysis.missingSkills.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {industryAnalysis.missingSkills.slice(0, 12).map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800 mb-1">Role Suggestions</div>
              <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                {industryAnalysis.suggestions.map((sug, i) => (
                  <li key={i}>{sug}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Machine Learning Classification Module */}
        <div className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
                <BrainCircuit className="w-4 h-4" />
                Machine Learning Module
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                {mlClassification.modelName}
              </h3>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${getMLBadgeClass(
                mlClassification.predictedCategory
              )}`}
            >
              {mlClassification.predictedCategory} ({mlClassification.confidence}%)
            </span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{mlClassification.datasetNotice}</span>
          </div>

          {/* Class Probabilities */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">Ensemble Class Probabilities</div>
            <ProgressBar
              value={mlClassification.classProbabilities.Excellent}
              label="Excellent"
              rightText={`${mlClassification.classProbabilities.Excellent}%`}
              heightClass="h-2"
            />
            <ProgressBar
              value={mlClassification.classProbabilities.Average}
              label="Average"
              rightText={`${mlClassification.classProbabilities.Average}%`}
              heightClass="h-2"
            />
            <ProgressBar
              value={mlClassification.classProbabilities['Needs Improvement']}
              label="Needs Improvement"
              rightText={`${mlClassification.classProbabilities['Needs Improvement']}%`}
              heightClass="h-2"
            />
          </div>

          {/* Model Evaluation Metrics */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">
                Holdout Evaluation ({mlClassification.evaluationMetrics.trainSamples} train /{' '}
                {mlClassification.evaluationMetrics.testSamples} test)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                Accuracy: {mlClassification.evaluationMetrics.accuracy}%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="py-1.5 px-2.5 text-left">Class</th>
                    <th className="py-1.5 px-2.5 text-right">Precision</th>
                    <th className="py-1.5 px-2.5 text-right">Recall</th>
                    <th className="py-1.5 px-2.5 text-right">F1 Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mlClassification.evaluationMetrics.perClassMetrics.map((m) => (
                    <tr key={m.label}>
                      <td className="py-1.5 px-2.5 font-medium text-slate-800">{m.label}</td>
                      <td className="py-1.5 px-2.5 text-right">{m.precision}%</td>
                      <td className="py-1.5 px-2.5 text-right">{m.recall}%</td>
                      <td className="py-1.5 px-2.5 text-right font-semibold">{m.f1Score}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* NLP Resume Text Analysis Breakdown */}
      <section className="bg-white rounded-2xl border border-blue-100 p-6 shadow-card space-y-5">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">NLP Text Processing &amp; Entity Extraction</h3>
            <p className="text-xs text-slate-500">
              Tokenization ({nlpDetails.totalTokens} tokens) → Stop-word filtering (
              {nlpDetails.filteredTokensCount} significant tokens) → Lemmatization → Entity extraction
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Skills */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Identified Skills ({nlpDetails.identifiedSkills.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nlpDetails.identifiedSkills.length > 0 ? (
                nlpDetails.identifiedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-blue-700 text-[11px] font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None detected</span>
              )}
            </div>
          </div>

          {/* Education */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" />
              Education Details
            </div>
            {nlpDetails.educationDetails.length > 0 ? (
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {nlpDetails.educationDetails.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No education lines extracted.</p>
            )}
          </div>

          {/* Experience */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-blue-600" />
              Experience Details
            </div>
            {nlpDetails.experienceDetails.length > 0 ? (
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {nlpDetails.experienceDetails.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No experience lines extracted.</p>
            )}
          </div>

          {/* Projects */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <FolderGit2 className="w-4 h-4 text-blue-600" />
              Projects
            </div>
            {nlpDetails.projectDetails.length > 0 ? (
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {nlpDetails.projectDetails.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No project lines extracted.</p>
            )}
          </div>

          {/* Certifications */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-600" />
              Certifications
            </div>
            {nlpDetails.certificationDetails.length > 0 ? (
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {nlpDetails.certificationDetails.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No certifications extracted.</p>
            )}
          </div>

          {/* Lemmatization Sample */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              Lemmatization Samples
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nlpDetails.lemmatizedSample.length > 0 ? (
                nlpDetails.lemmatizedSample.slice(0, 10).map((item, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-slate-700"
                  >
                    {item.original} → <strong className="text-blue-700">{item.lemma}</strong>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">Tokens already in base form.</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Feedback Generation Cards */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-bold text-slate-900">Actionable Feedback &amp; Recommendations</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'Content Improvements', items: feedback.contentSuggestions },
            { title: 'Keyword Optimization', items: feedback.keywordSuggestions },
            { title: 'Formatting Suggestions', items: feedback.formattingSuggestions },
            { title: 'Experience & Projects', items: feedback.experienceSuggestions },
            { title: 'ATS Compatibility Tips', items: feedback.atsSuggestions },
          ].map((group) => (
            <div
              key={group.title}
              className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-2"
            >
              <h4 className="text-sm font-bold text-blue-900">{group.title}</h4>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {group.items.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
