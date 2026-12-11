import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Home from './components/Home.jsx'
import MarksForm from './components/MarksForm.jsx'
import Quiz from './components/Quiz.jsx'
import Result from './components/Result.jsx'
import Dashboard from './components/Dashboard.jsx'
import RoadmapView from './components/RoadmapView.jsx'
import Login from './components/auth/Login.jsx'
import Register from './components/auth/Register.jsx'
import Profile from './components/Profile.jsx'
import LanguageSwitcher from './components/ui/LanguageSwitcher.jsx'
import LanguagePrompt from './components/ui/LanguagePrompt.jsx'
import { useTranslation } from 'react-i18next'
import { useAuth } from './contexts/AuthContext.jsx'

export default function App() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('') // 'studying' | 'completed'
  const { isAuthenticated, logout, isLoading } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path) => location.pathname === path
  const requireAuth = (el) =>
    isLoading ? <div className="flex justify-center items-center h-64">Loading...</div> : isAuthenticated ? el : <Navigate to="/login" state={{ from: location }} replace />

  useEffect(() => {
    const onSessionExpired = () => navigate('/login?expired=1', { replace: true })
    window.addEventListener('auth:logout', onSessionExpired)
    return () => window.removeEventListener('auth:logout', onSessionExpired)
  }, [navigate])

  return (
    <div className="min-h-screen bg-[#182B30] text-[#D8D7D2] flex flex-col selection:bg-[#9E2E1E]/35 selection:text-[#D8D7D2] relative overflow-x-hidden font-sans">
      <LanguagePrompt />

      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[20%] w-[600px] h-[500px] bg-[#164346]/45 rounded-full blur-[140px]"></div>
        <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] bg-[#9E2E1E]/15 rounded-full blur-[160px]"></div>
        <div className="absolute bottom-[10%] left-[30%] w-[600px] h-[400px] bg-[#7B241E]/15 rounded-full blur-[150px]"></div>
      </div>

      {/* Floating Glassmorphic Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#182B30]/85 border-b border-[#164346] transition-all">
        <div className="container flex items-center justify-between py-3.5">

          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#9E2E1E] to-[#7B241E] flex items-center justify-center text-xl shadow-lg shadow-[#7B241E]/40 group-hover:scale-105 transition-transform">
                🧭
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#D8D7D2] via-[#D8D7D2] to-[#9E2E1E] bg-clip-text text-transparent">
                  {t('app_name', 'Saarthi AI')}
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-bold tracking-widest text-[#D8D7D2]/60">
                  {t('app_tagline', 'Career Intelligence Platform')}
                </span>
              </div>
            </Link>

            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1.5 bg-[#164346]/60 p-1 rounded-xl border border-[#D8D7D2]/15 text-sm">
                <Link
                  to="/"
                  className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${isActive('/') ? 'bg-[#9E2E1E]/25 text-[#D8D7D2] border border-[#9E2E1E]/60 shadow-sm' : 'text-[#D8D7D2]/80 hover:text-white hover:bg-[#164346]'
                    }`}
                >
                  {t('nav_home', 'Home')}
                </Link>
                <Link
                  to="/quiz"
                  className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${isActive('/quiz') ? 'bg-[#9E2E1E]/25 text-[#D8D7D2] border border-[#9E2E1E]/60 shadow-sm' : 'text-[#D8D7D2]/80 hover:text-white hover:bg-[#164346]'
                    }`}
                >
                  {t('nav_assessment', 'Assessment')}
                </Link>
                <Link
                  to="/dashboard"
                  className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${isActive('/dashboard') ? 'bg-[#9E2E1E]/25 text-[#D8D7D2] border border-[#9E2E1E]/60 shadow-sm' : 'text-[#D8D7D2]/80 hover:text-white hover:bg-[#164346]'
                    }`}
                >
                  {t('nav_dashboard', 'Dashboard')}
                </Link>
              </nav>
            )}
          </div>

          {/* User Controls & Language Switcher */}
          <div className="flex items-center gap-3">
            {!isLoading && (
              <div className="flex items-center gap-2.5">
                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard" className="hidden sm:inline-flex btn-secondary text-xs py-2 px-3.5">
                      📊 {t('nav_dashboard', 'Dashboard')}
                    </Link>
                    <Link to="/profile" className="hidden sm:inline-flex btn-secondary text-xs py-2 px-3.5">
                      👤 {t('nav_profile', 'Profile')}
                    </Link>
                    <button
                      onClick={logout}
                      className="px-3 py-1.5 text-xs font-semibold text-[#D8D7D2] hover:text-white bg-[#7B241E]/40 hover:bg-[#9E2E1E]/50 border border-[#9E2E1E]/40 rounded-lg transition-colors"
                    >
                      {t('nav_logout', 'Logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-[#D8D7D2]/85 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#164346]/80 transition-colors">
                      {t('nav_signin', 'Sign In')}
                    </Link>
                    <Link to="/register" className="btn text-xs py-2 px-3.5">
                      {t('nav_signup', 'Get Started Free')}
                    </Link>
                  </>
                )}
              </div>
            )}

            {/* Rich Language Switcher */}
            <LanguageSwitcher />

            {/* Mobile Menu Toggle */}
            {isAuthenticated && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-[#164346] border border-[#D8D7D2]/15 text-[#D8D7D2] hover:text-white"
              >
                {mobileMenuOpen ? '✕' : '☰'}
              </button>
            )}
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {isAuthenticated && mobileMenuOpen && (
          <div className="md:hidden border-t border-[#164346] bg-[#182B30]/95 backdrop-blur-2xl p-4 space-y-3 animate-fadeIn">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-[#164346] border border-[#D8D7D2]/15 text-[#D8D7D2]"
              >
                🏠 {t('nav_home', 'Home')}
              </Link>
              <Link
                to="/quiz"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-[#9E2E1E]/25 border border-[#9E2E1E]/60 text-[#D8D7D2]"
              >
                ✍️ {t('nav_assessment', 'Assessment')}
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-[#164346] border border-[#D8D7D2]/15 text-[#D8D7D2]"
              >
                📊 {t('nav_dashboard', 'Dashboard')}
              </Link>
              <Link
                to="/roadmap"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-[#164346] border border-[#D8D7D2]/15 text-[#D8D7D2]"
              >
                🗺️ {t('nav_roadmaps', 'Roadmaps')}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="container py-8 relative z-10 flex-1">
        <Routes>
          <Route path="/" element={<Home setMode={setMode} />} />
          <Route path="/marks" element={requireAuth(<MarksForm onContinue={(payload) => navigate('/quiz', { state: { mode: 'studying', payload } })} />)} />
          <Route path="/quiz" element={requireAuth(<Quiz />)} />
          <Route path="/result" element={<Result />} />
          <Route path="/dashboard" element={requireAuth(<Dashboard />)} />
          <Route path="/roadmap" element={<RoadmapView />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/profile" element={requireAuth(<Profile />)} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#164346] bg-[#182B30]/80 backdrop-blur-lg py-8 text-center text-xs text-[#D8D7D2]/70 mt-auto">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-[#D8D7D2]">
            <span>🧭 {t('app_name', 'Saarthi AI')}</span>
            <span className="text-[#9E2E1E]">•</span>
            <span className="text-[#D8D7D2]/70 font-normal">{t('footer', 'Made for students and professionals across India')}</span>
          </div>
          <div className="flex items-center gap-4 text-[#D8D7D2]/70">
            <Link to="/quiz" className="hover:text-[#9E2E1E] transition-colors">{t('nav_assessment', 'Assessment')}</Link>
            {isAuthenticated && <Link to="/dashboard" className="hover:text-[#9E2E1E] transition-colors">{t('nav_dashboard', 'Dashboard')}</Link>}
            <Link to="/roadmap" className="hover:text-[#9E2E1E] transition-colors">{t('nav_roadmaps', 'Roadmaps')}</Link>
          </div>
          <div className="text-[#D8D7D2]/70">
            {t('hackathon_ready', 'Powered by O*NET & Machine Learning')}
          </div>
        </div>
      </footer>

    </div>
  )
}