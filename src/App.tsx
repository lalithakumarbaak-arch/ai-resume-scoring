import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AnalysisProvider } from './hooks/useAnalysisContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { DetailedAnalysisPage } from './pages/DetailedAnalysisPage';
import { AtsCheckerPage } from './pages/AtsCheckerPage';
import { KeywordAnalysisPage } from './pages/KeywordAnalysisPage';
import { HistoryPage } from './pages/HistoryPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  return (
    <AnalysisProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<HomePage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="analyzer" element={<AnalyzerPage />} />
            <Route path="analysis" element={<DetailedAnalysisPage />} />
            <Route path="ats-checker" element={<AtsCheckerPage />} />
            <Route path="keywords" element={<KeywordAnalysisPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AnalysisProvider>
  );
}

export default App;
