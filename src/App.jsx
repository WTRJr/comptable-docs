import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Documents from './pages/Documents'
import Upload from './pages/Upload'
import Users from './pages/Users'
import Historique from './pages/Historique'

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Shared Route: The single truth for Admin, Comptable, and Consultant */}
      <Route path="/documents" element={
        <ProtectedRoute allowedRoles={['admin', 'comptable', 'consultant']}>
          <Documents />
        </ProtectedRoute>
      } />

      {/* Operational Routes: Admin & Comptable only */}
      <Route path="/upload" element={
        <ProtectedRoute allowedRoles={['admin', 'comptable']}>
          <Upload />
        </ProtectedRoute>
      } />

      {/* Admin Only Routes */}
      <Route path="/utilisateurs" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Users />
        </ProtectedRoute>
      } />

      <Route path="/historique" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Historique />
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="/" element={<Navigate to="/documents" replace />} />
    </Routes>
  )
}