import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAllHistoryRecords,
  deleteHistoryRecordById,
  extractErrorMessage,
  fetchAnalysisById,
  fetchDashboardStats,
  fetchHistoryList,
} from '../services/api';
import { DashboardStats, HistorySummary, ResumeAnalysisResult } from '../types/resume';

interface AnalysisContextValue {
  currentAnalysis: ResumeAnalysisResult | null;
  setCurrentAnalysis: (analysis: ResumeAnalysisResult | null) => void;
  dashboardStats: DashboardStats | null;
  history: HistorySummary[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  loadAnalysisById: (id: string) => Promise<ResumeAnalysisResult | null>;
  deleteRecord: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const AnalysisContext = createContext<AnalysisContextValue | undefined>(undefined);
const STORAGE_KEY = 'resumeai_active_analysis_id';

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentAnalysis, setCurrentAnalysisState] = useState<ResumeAnalysisResult | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<HistorySummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const setCurrentAnalysis = useCallback((analysis: ResumeAnalysisResult | null) => {
    setCurrentAnalysisState(analysis);
    if (analysis) {
      localStorage.setItem(STORAGE_KEY, analysis.id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [stats, historyItems] = await Promise.all([
        fetchDashboardStats(),
        fetchHistoryList(),
      ]);
      setDashboardStats(stats);
      setHistory(historyItems);

      // Hydrate active analysis from stored ID or most recent record
      const savedId = localStorage.getItem(STORAGE_KEY);
      const targetId =
        savedId && historyItems.some((item) => item.id === savedId)
          ? savedId
          : historyItems[0]?.id;

      if (targetId && (!currentAnalysis || currentAnalysis.id !== targetId)) {
        const record = await fetchAnalysisById(targetId);
        setCurrentAnalysisState(record);
        localStorage.setItem(STORAGE_KEY, record.id);
      } else if (!targetId) {
        setCurrentAnalysisState(null);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [currentAnalysis]);

  useEffect(() => {
    void refreshData();
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAnalysisById = useCallback(
    async (id: string): Promise<ResumeAnalysisResult | null> => {
      try {
        const record = await fetchAnalysisById(id);
        setCurrentAnalysis(record);
        return record;
      } catch (err) {
        setError(extractErrorMessage(err));
        return null;
      }
    },
    [setCurrentAnalysis]
  );

  const deleteRecord = useCallback(
    async (id: string) => {
      await deleteHistoryRecordById(id);
      if (currentAnalysis?.id === id) {
        setCurrentAnalysis(null);
      }
      await refreshData();
    },
    [currentAnalysis, refreshData, setCurrentAnalysis]
  );

  const clearHistory = useCallback(async () => {
    await clearAllHistoryRecords();
    setCurrentAnalysis(null);
    await refreshData();
  }, [refreshData, setCurrentAnalysis]);

  return (
    <AnalysisContext.Provider
      value={{
        currentAnalysis,
        setCurrentAnalysis,
        dashboardStats,
        history,
        loading,
        error,
        refreshData,
        loadAnalysisById,
        deleteRecord,
        clearHistory,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return ctx;
}
