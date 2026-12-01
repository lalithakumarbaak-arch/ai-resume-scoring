import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  Target,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  analyzeResumeFile,
  extractErrorMessage,
  previewResumeText,
} from '../services/api';
import { useAnalysis } from '../hooks/useAnalysisContext';
import { TargetJobRole } from '../types/resume';
import {
  ACCEPTED_FILE_EXTENSIONS,
  MAX_UPLOAD_SIZE_BYTES,
  TARGET_JOB_ROLES,
} from '../utils/constants';
import { formatFileSize } from '../utils/formatters';

export const AnalyzerPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { setCurrentAnalysis, refreshData } = useAnalysis();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState<TargetJobRole>('Software Developer');
  const [previewText, setPreviewText] = useState<string>('');
  const [previewWordCount, setPreviewWordCount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    const ext = '.' + (file.name.split('.').pop()?.toLowerCase() || '');
    if (!ACCEPTED_FILE_EXTENSIONS.includes(ext)) {
      return `Unsupported file type "${ext}". Please upload a PDF, DOCX, or TXT file.`;
    }
    if (file.size === 0) {
      return 'The selected file is empty.';
    }
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return `File size (${formatFileSize(file.size)}) exceeds the 5 MB limit.`;
    }
    return null;
  };

  const handleFileSelection = async (file: File) => {
    setError(null);
    const validationErr = validateFile(file);
    if (validationErr) {
      setError(validationErr);
      setSelectedFile(null);
      setPreviewText('');
      setPreviewWordCount(0);
      return;
    }

    setSelectedFile(file);
    setExtracting(true);
    try {
      const preview = await previewResumeText(file);
      setPreviewText(preview.extractedText);
      setPreviewWordCount(preview.wordCount);
    } catch (err) {
      setError(extractErrorMessage(err));
      setPreviewText('');
      setPreviewWordCount(0);
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFileSelection(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please upload a PDF, DOCX, or TXT resume first.');
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const result = await analyzeResumeFile(selectedFile, targetRole);
      setCurrentAnalysis(result);
      await refreshData();
      navigate('/analysis');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setPreviewText('');
    setPreviewWordCount(0);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Resume Analyzer</h2>
        <p className="text-sm text-slate-500">
          Upload your PDF, DOCX, or TXT resume, preview extracted text, select a target job role,
          and run the full NLP &amp; ML scoring pipeline.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Upload & Configuration */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">
                1. Upload Resume Document
              </label>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-blue-200 bg-blue-50/30 hover:bg-blue-50/70 hover:border-blue-400'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFileSelection(file);
                  }}
                />
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Drag &amp; drop your resume here, or{' '}
                  <span className="text-blue-600 underline">browse</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supports PDF, DOCX, TXT • Max 5 MB
                </p>
              </div>
            </div>

            {/* Selected File Metadata */}
            {selectedFile && (
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{formatFileSize(selectedFile.size)}</span>
                      {previewWordCount > 0 && <span>• {previewWordCount} words extracted</span>}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  aria-label="Remove uploaded file"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Target Job Role Selector */}
            <div>
              <label
                htmlFor="target-role-select"
                className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-2"
              >
                <Target className="w-4 h-4 text-blue-600" />
                2. Target Job Role / Industry
              </label>
              <select
                id="target-role-select"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value as TargetJobRole)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {TARGET_JOB_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                Used for role suitability scoring, missing skill detection, and ATS keyword density.
              </p>
            </div>

            {/* Analyze Button */}
            <button
              type="button"
              onClick={() => void handleAnalyze()}
              disabled={!selectedFile || analyzing || extracting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-bold transition-all shadow-sm"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running NLP, Scoring &amp; ML Pipeline...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Resume
                </>
              )}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-card text-xs text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              What happens during analysis?
            </div>
            <p>• Text extraction (PDF / DOCX / TXT) &amp; normalization</p>
            <p>• NLP tokenization, stop-word removal &amp; lemmatization</p>
            <p>• 10-feature extraction &amp; Random Forest ML classification</p>
            <p>• 5-criteria weighted scoring, ATS audit &amp; feedback generation</p>
          </div>
        </div>

        {/* Right column: Extracted Resume Text Preview */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-card h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Extracted Resume Text Preview</h3>
                <p className="text-xs text-slate-500">
                  Live text parsed from your uploaded document before scoring.
                </p>
              </div>
              {extracting && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Extracting text...
                </span>
              )}
            </div>

            {previewText ? (
              <pre className="flex-1 min-h-[380px] max-h-[540px] overflow-y-auto p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-mono leading-relaxed">
                {previewText}
              </pre>
            ) : (
              <div className="flex-1 min-h-[380px] rounded-xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <FileText className="w-10 h-10 mb-2 text-slate-300" />
                <p className="text-sm font-medium text-slate-500">No document preview yet</p>
                <p className="text-xs mt-1 max-w-sm">
                  Upload a PDF, DOCX, or TXT file on the left to inspect its extracted plain text
                  immediately.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
