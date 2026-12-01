import { Request, Response } from 'express';
import crypto from 'crypto';
import { ALL_JOB_ROLES, JOB_ROLE_PROFILES } from '../data/jobRoles';
import { ResumeAnalysisResult, TargetJobRole } from '../types/resume';
import { extractTextFromFile } from '../utils/textExtractor';
import { processResumeText } from '../utils/nlpProcessor';
import { evaluateATSCompatibility } from '../services/atsChecker';
import { analyzeKeywords } from '../services/keywordAnalyzer';
import { calculateResumeScores } from '../services/scoringEngine';
import { classifyResumeWithML } from '../services/mlClassifier';
import { analyzeIndustryFit } from '../services/industryAnalyzer';
import { generateFeedback } from '../services/feedbackGenerator';
import {
  clearAllHistory,
  deleteHistoryRecord,
  getAnalysisById,
  getDashboardStats,
  getHistorySummaries,
  saveAnalysisRecord,
} from '../services/historyService';

function resolveTargetRole(input?: string): TargetJobRole {
  if (input && input in JOB_ROLE_PROFILES) {
    return input as TargetJobRole;
  }
  return 'Software Developer';
}

export async function previewExtractedText(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No resume file uploaded.' });
      return;
    }

    const { text, fileType } = await extractTextFromFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    res.json({
      filename: req.file.originalname,
      fileSizeBytes: req.file.size,
      fileType,
      extractedText: text,
      wordCount: text.split(/\s+/).filter(Boolean).length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to extract resume text.';
    res.status(400).json({ error: message });
  }
}

export async function analyzeResume(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Please upload a PDF, DOCX, or TXT resume file.' });
      return;
    }

    const targetRole = resolveTargetRole(req.body?.targetRole);
    const { text, fileType } = await extractTextFromFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    const { nlpDetails, features, lemmatizedTokens, tokenFrequencies } = processResumeText(
      text,
      targetRole
    );

    const atsCompatibility = evaluateATSCompatibility(text, features, nlpDetails, targetRole);
    const keywordAnalysis = analyzeKeywords(text, lemmatizedTokens, tokenFrequencies, targetRole);
    const { overallScore, grade, categoryScores } = calculateResumeScores(
      text,
      features,
      nlpDetails,
      atsCompatibility,
      keywordAnalysis
    );
    const mlClassification = classifyResumeWithML(features);
    const industryAnalysis = analyzeIndustryFit(text, targetRole);
    const feedback = generateFeedback(
      overallScore,
      categoryScores,
      features,
      atsCompatibility,
      keywordAnalysis,
      industryAnalysis
    );

    const result: ResumeAnalysisResult = {
      id: crypto.randomUUID(),
      filename: req.file.originalname,
      fileSizeBytes: req.file.size,
      fileType,
      analyzedAt: new Date().toISOString(),
      targetRole,
      extractedText: text,
      overallScore,
      grade,
      categoryScores,
      features,
      nlpDetails,
      mlClassification,
      atsCompatibility,
      keywordAnalysis,
      industryAnalysis,
      feedback,
    };

    saveAnalysisRecord(result);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Resume analysis failed.';
    res.status(400).json({ error: message });
  }
}

export function listJobRoles(_req: Request, res: Response): void {
  res.json(ALL_JOB_ROLES);
}

export function fetchDashboardStats(_req: Request, res: Response): void {
  res.json(getDashboardStats());
}

export function fetchHistory(_req: Request, res: Response): void {
  res.json(getHistorySummaries());
}

export function fetchAnalysisById(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const record = getAnalysisById(id);
  if (!record) {
    res.status(404).json({ error: 'Analysis record not found.' });
    return;
  }
  res.json(record);
}

export function removeHistoryRecord(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const deleted = deleteHistoryRecord(id);
  if (!deleted) {
    res.status(404).json({ error: 'Analysis record not found.' });
    return;
  }
  res.json({ message: 'Record deleted successfully.' });
}

export function wipeHistory(_req: Request, res: Response): void {
  clearAllHistory();
  res.json({ message: 'Analysis history cleared.' });
}
