import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { IssueListPage } from './pages/IssueListPage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { IssueEditorPage } from './pages/IssueEditorPage';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/issues" element={<IssueListPage />} />
            <Route path="/issues/new" element={<IssueEditorPage mode="create" />} />
            <Route path="/issues/:id" element={<IssueDetailPage />} />
            <Route path="/issues/:id/edit" element={<IssueEditorPage mode="edit" />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/issues" replace />} />
        <Route path="*" element={<Navigate to="/issues" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
