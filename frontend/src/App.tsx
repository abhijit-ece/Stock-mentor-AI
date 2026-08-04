import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MainLayout } from './components/layout/MainLayout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Lazy loaded page components
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Trading = lazy(() => import('./pages/Trading').then(m => ({ default: m.Trading })));
const LearningCenter = lazy(() => import('./pages/LearningCenter').then(m => ({ default: m.LearningCenter })));
const StockReplay = lazy(() => import('./pages/StockReplay').then(m => ({ default: m.StockReplay })));
const PortfolioAnalysis = lazy(() => import('./pages/PortfolioAnalysis').then(m => ({ default: m.PortfolioAnalysis })));
const ProfitCalculator = lazy(() => import('./pages/ProfitCalculator').then(m => ({ default: m.ProfitCalculator })));
const LearningJournal = lazy(() => import('./pages/LearningJournal').then(m => ({ default: m.LearningJournal })));
const Leaderboard = lazy(() => import('./pages/Leaderboard').then(m => ({ default: m.Leaderboard })));
const AdminPanel = lazy(() => import('./pages/AdminPanel').then(m => ({ default: m.AdminPanel })));

// Generic loading fallback layout
const PageLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#080c14] text-[#f1f5f9]">
    <div className="flex flex-col items-center gap-2">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      <span className="text-xs text-slate-500 font-semibold">Loading Workspace...</span>
    </div>
  </div>
);

// Protected Route Wrapper Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080c14] text-[#f1f5f9]">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <span className="text-xs text-slate-500 font-semibold">Validating Credentials...</span>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

// Admin Route Wrapper Component
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080c14] text-[#f1f5f9]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!token || user?.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

const AppContent: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Main Workspace Routes */}
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/trading" element={<ProtectedRoute><Trading /></ProtectedRoute>} />
        <Route path="/learning" element={<ProtectedRoute><LearningCenter /></ProtectedRoute>} />
        <Route path="/replay" element={<ProtectedRoute><StockReplay /></ProtectedRoute>} />
        <Route path="/analysis" element={<ProtectedRoute><PortfolioAnalysis /></ProtectedRoute>} />
        <Route path="/calculator" element={<ProtectedRoute><ProfitCalculator /></ProtectedRoute>} />
        <Route path="/journal" element={<ProtectedRoute><LearningJournal /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

        {/* Restricted Admin Route */}
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />

        {/* Fallback routing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
