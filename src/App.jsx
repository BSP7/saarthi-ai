import React, { useState } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Home from './components/Home.jsx'
import MarksForm from './components/MarksForm.jsx'
import Quiz from './components/Quiz.jsx'
import Result from './components/Result.jsx'
import Login from './components/auth/Login.jsx'
import Register from './components/auth/Register.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import Profile from './components/Profile.jsx'
import { useTranslation } from 'react-i18next'
import { useAuth } from './contexts/AuthContext.jsx'

export default function App() {
  const { i18n, t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('') // 'studying' | 'completed'
  const { isAuthenticated, logout, isLoading } = useAuth()

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng)
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="text-xl font-semibold">Saarthi AI</Link>
          <div className="flex items-center gap-4">
            {!isLoading && (
              <div className="flex gap-4">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="text-gray-700 hover:text-blue-600 font-medium">Profile</Link>
                    <button onClick={logout} className="text-gray-700 hover:text-red-600 font-medium">Logout</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-gray-700 hover:text-blue-600 font-medium">Login</Link>
                    <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium">Sign Up</Link>
                  </>
                )}
              </div>
            )}
            <select
              aria-label="language"
              className="select ml-4"
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
          </div>
        </div>
      </header>

      <main className="container py-6">
        <Routes>
          <Route path="/" element={<Home setMode={setMode} />} />
          <Route path="/marks" element={<MarksForm onContinue={(payload) => navigate('/quiz', { state: { mode: 'studying', payload } })} />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            {/* Future protected routes (Dashboard, Roadmap, etc) will go here */}
          </Route>
        </Routes>
      </main>

      <footer className="container py-8 text-center text-sm text-gray-500">
        {t('footer')} • {t('hackathon_ready')}
      </footer>
    </div>
  )
}