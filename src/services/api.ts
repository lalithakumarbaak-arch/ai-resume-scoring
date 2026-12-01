import axios from 'axios';
import {
  DashboardStats,
  HistorySummary,
  JobRoleProfile,
  PreviewTextResponse,
  ResumeAnalysisResult,
  TargetJobRole,
} from '../types/resume';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const serverMsg = (err.response?.data as { error?: string } | undefined)?.error;
    if (serverMsg) return serverMsg;
    if (err.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
    if (!err.response) {
      return 'Cannot reach the ResumeAI backend server. Make sure the backend is running on port 5000.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}

export async function previewResumeText(file: File): Promise<PreviewTextResponse> {
  const formData = new FormData();
  formData.append('resume', file);
  const { data } = await apiClient.post<PreviewTextResponse>('/resumes/preview', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function analyzeResumeFile(
  file: File,
  targetRole: TargetJobRole
): Promise<ResumeAnalysisResult> {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('targetRole', targetRole);
  const { data } = await apiClient.post<ResumeAnalysisResult>('/resumes/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await apiClient.get<DashboardStats>('/dashboard');
  return data;
}

export async function fetchHistoryList(): Promise<HistorySummary[]> {
  const { data } = await apiClient.get<HistorySummary[]>('/history');
  return data;
}

export async function fetchAnalysisById(id: string): Promise<ResumeAnalysisResult> {
  const { data } = await apiClient.get<ResumeAnalysisResult>(`/history/${id}`);
  return data;
}

export async function deleteHistoryRecordById(id: string): Promise<void> {
  await apiClient.delete(`/history/${id}`);
}

export async function clearAllHistoryRecords(): Promise<void> {
  await apiClient.delete('/history');
}

export async function fetchJobRoles(): Promise<JobRoleProfile[]> {
  const { data } = await apiClient.get<JobRoleProfile[]>('/roles');
  return data;
}
