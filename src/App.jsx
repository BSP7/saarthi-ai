import React, { useState } from 'react'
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

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col selection:bg-blue-500/30 selection:text-blue-200 relative overflow-x-hidden font-sans">
      
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[20%] w-[600px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]"></div>
        <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[160px]"></div>
        <div className="absolute bottom-[10%] left-[30%] w-[600px] h-[400px] bg-purple-600/10 rounded-full blur-[150px]"></div>
      </div>

      {/* Floating Glassmorphic Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#090d16]/85 border-b border-slate-800/80 transition-all">
        <div className="container flex items-center justify-between py-3.5">
          
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                🧭
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-300 bg-clip-text text-transparent">
                  {t('app_name', 'Saarthi AI')}
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-bold tracking-widest text-slate-400">
                  {t('app_tagline', 'Career Intelligence Platform')}
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-slate-800/60 text-sm">
              <Link 
                to="/" 
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                  isActive('/') ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {t('nav_home', 'Home')}
              </Link>
              <Link 
                to="/quiz" 
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                  isActive('/quiz') ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {t('nav_assessment', 'Assessment')}
              </Link>
              <Link 
                to="/dashboard" 
                className={`px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                  isActive('/dashboard') ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {t('nav_dashboard', 'Dashboard')}
              </Link>
            </nav>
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
                      className="px-3 py-1.5 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      {t('nav_logout', 'Logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-slate-300 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors">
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
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-2xl p-4 space-y-3 animate-fadeIn">
            <div className="grid grid-cols-2 gap-2">
              <Link 
                to="/" 
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-slate-900 border border-slate-800 text-slate-200"
              >
                🏠 {t('nav_home', 'Home')}
              </Link>
              <Link 
                to="/quiz" 
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-blue-600/20 border border-blue-500/40 text-blue-300"
              >
                ✍️ {t('nav_assessment', 'Assessment')}
              </Link>
              <Link 
                to="/dashboard" 
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-slate-900 border border-slate-800 text-slate-200"
              >
                📊 {t('nav_dashboard', 'Dashboard')}
              </Link>
              <Link 
                to="/roadmap" 
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-center text-sm font-semibold bg-slate-900 border border-slate-800 text-slate-200"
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
          <Route path="/marks" element={<MarksForm onContinue={(payload) => navigate('/quiz', { state: { mode: 'studying', payload } })} />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/roadmap" element={<RoadmapView />} />
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/profile" element={isLoading ? <div className="flex justify-center items-center h-64">Loading...</div> : isAuthenticated ? <Profile /> : <Navigate to="/login" state={{ from: location }} replace />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 backdrop-blur-lg py-8 text-center text-xs text-slate-400 mt-auto">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-300">
            <span>🧭 {t('app_name', 'Saarthi AI')}</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400 font-normal">{t('footer', 'Made for students and professionals across India')}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Link to="/quiz" className="hover:text-blue-400 transition-colors">{t('nav_assessment', 'Assessment')}</Link>
            <Link to="/dashboard" className="hover:text-blue-400 transition-colors">{t('nav_dashboard', 'Dashboard')}</Link>
            <Link to="/roadmap" className="hover:text-blue-400 transition-colors">{t('nav_roadmaps', 'Roadmaps')}</Link>
          </div>
          <div className="text-slate-400">
            {t('hackathon_ready', 'Powered by O*NET & Machine Learning')}
          </div>
        </div>
      </footer>

    </div>
  )
}