
import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './pages/admin/ProtectedRoute'

import './index.css'

// Lazy loading halaman
const App = lazy(() => import('./App'))

const Login = lazy(() => import('./pages/admin/Login'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Profile = lazy(() => import('./pages/admin/Profile'))
const Skills = lazy(() => import('./pages/admin/Skills'))
const Experience = lazy(() => import('./pages/admin/Experience'))
const CV = lazy(() => import('./pages/admin/CV'))
const Portfolio = lazy(() => import('./pages/admin/Portfolio'))
const Media = lazy(() => import('./pages/admin/Media'))
const Education = lazy(() => import('./pages/admin/Education'))
const Certifications = lazy(() => import('./pages/admin/Certifications'))

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b1120]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

        <p className="mt-4 text-sm text-slate-400">
          Loading page...
        </p>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<App />} />

            {/* Authentication */}
            <Route path="/login" element={<Login />} />

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin Profile */}
            <Route
              path="/admin/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Admin Skills */}
            <Route
              path="/admin/skills"
              element={
                <ProtectedRoute>
                  <Skills />
                </ProtectedRoute>
              }
            />

            {/* Admin Experience */}
            <Route
              path="/admin/experience"
              element={
                <ProtectedRoute>
                  <Experience />
                </ProtectedRoute>
              }
            />

            {/* Admin Education */}
            <Route
              path="/admin/education"
              element={
                <ProtectedRoute>
                  <Education />
                </ProtectedRoute>
              }
            />

            {/* Admin Certifications */}
            <Route
              path="/admin/certifications"
              element={
                <ProtectedRoute>
                  <Certifications />
                </ProtectedRoute>
              }
            />

            {/* Admin CV */}
            <Route
              path="/admin/cv"
              element={
                <ProtectedRoute>
                  <CV />
                </ProtectedRoute>
              }
            />

            {/* Admin Portfolio */}
            <Route
              path="/admin/portfolio"
              element={
                <ProtectedRoute>
                  <Portfolio />
                </ProtectedRoute>
              }
            />

            {/* Admin Media */}
            <Route
              path="/admin/media"
              element={
                <ProtectedRoute>
                  <Media />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>
)

