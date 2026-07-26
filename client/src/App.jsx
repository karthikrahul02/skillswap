import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import { ProtectedRoute } from './components/ui'

import Landing        from './pages/Landing'
import { Register, VerifyOTP } from './pages/Register'
import Login          from './pages/Login'
import Dashboard      from './pages/Dashboard'
import Discovery      from './pages/Discovery'
import TeacherProfile from './pages/TeacherProfile'
import { MySessions, SessionDetail } from './pages/Sessions'
import { Leaderboard, EditProfile } from './pages/LeaderboardAndProfile'
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/"        element={<Landing />}   />
        <Route path="/register" element={<Register />} />
        <Route path="/verify"   element={<VerifyOTP />} />
        <Route path="/login"    element={<Login />}    />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected */}
        <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/discover"   element={<ProtectedRoute><Discovery /></ProtectedRoute>} />
        <Route path="/profile/:id" element={<ProtectedRoute><TeacherProfile /></ProtectedRoute>} />
        <Route path="/profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/sessions"    element={<ProtectedRoute><MySessions /></ProtectedRoute>} />
        <Route path="/sessions/:id" element={<ProtectedRoute><SessionDetail /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
