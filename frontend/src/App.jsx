import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ToastProvider';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProgramsPage from './pages/ProgramsPage';
import PoliciesPage from './pages/PoliciesPage';
import EvidenceUploadPage from './pages/EvidenceUploadPage';
import ExceptionQueuePage from './pages/ExceptionQueuePage';
import ExportPage from './pages/ExportPage';
import AuditLogPage from './pages/AuditLogPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="programs" element={<ProgramsPage />} />
              <Route path="policies" element={<PoliciesPage />} />
              <Route path="evidence" element={<EvidenceUploadPage />} />
              <Route path="exceptions" element={<ExceptionQueuePage />} />
              <Route path="export" element={<ExportPage />} />
              <Route path="audit" element={<AuditLogPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
