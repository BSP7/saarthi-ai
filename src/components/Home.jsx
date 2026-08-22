import React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Home({ setMode }) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [hasSaved, setHasSaved] = React.useState(false)

  React.useEffect(() => {
    try {
      const s = sessionStorage.getItem('saarthi_state') || 
                sessionStorage.getItem('saarthi_v2_answers') || 
                localStorage.getItem('saarthi_v2_dashboard')
      setHasSaved(!!s)
    } catch (e) { setHasSaved(false) }
  }, [])

  return (
    <div className="space-y-16 py-4">
      
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-4xl mx-auto pt-6">
        
        {/* Glow Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-500/10">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
          <span>{t('hero_tag', 'Next-Generation Career Intelligence & Roadmap Engine')}</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight font-display">
          {t('hero_title_1', 'Discover Your Ideal Career Path with')}{' '}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            {t('hero_title_gradient', 'AI & O*NET Precision')}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {t('hero_subtitle', 'Unlock personalized career suitability scores across 30 psychometric dimensions, pinpoint critical skill gaps, and execute customized 6-month learning roadmaps.')}
        </p>

        {/* Primary Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            className="btn text-base py-3.5 px-8 shadow-xl shadow-blue-600/30 w-full sm:w-auto"
            onClick={() => { setMode('completed'); navigate('/quiz', { state: { mode: 'completed' } }) }}
          >
            <span>✨ {t('hero_cta_assessment', 'Start Full AI Assessment')}</span>
            <span>→</span>
          </button>

          <button
            className="btn-secondary text-base py-3.5 px-8 w-full sm:w-auto"
            onClick={() => { setMode('studying'); navigate('/marks') }}
          >
            <span>📚 {t('hero_cta_marks', 'Explore with Academic Marks')}</span>
          </button>
        </div>

        {/* Resume Banner */}
        {hasSaved && (
          <div className="mt-6 max-w-2xl mx-auto bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
            <div className="flex items-center gap-3 text-left">
              <span className="text-2xl">⏳</span>
              <div>
                <div className="text-sm font-bold text-amber-300">{t('resume_banner_title', 'Previous Session Detected')}</div>
                <div className="text-xs text-slate-400">{t('resume_banner_desc', 'You have an in-progress assessment or cached recommendation report.')}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button 
                className="btn text-xs py-2 px-4 bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-slate-950 font-bold"
                onClick={() => {
                  const last = localStorage.getItem('saarthi_v2_dashboard')
                  if (last) { navigate('/result') }
                  else { navigate('/quiz') }
                }}
              >
                {t('resume_btn', 'Resume Session')}
              </button>
              <button 
                className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 rounded-xl transition-colors"
                onClick={() => {
                  try {
                    sessionStorage.clear()
                    localStorage.removeItem('saarthi_v2_dashboard')
                    setHasSaved(false)
                  } catch (e) {}
                }}
              >
                {t('clear_btn', 'Clear')}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 3 Core Value Pillars */}
      <div className="grid md:grid-cols-3 gap-6 pt-4">
        
        {/* Card 1 */}
        <div className="card space-y-4 group hover:border-blue-500/50 hover:bg-slate-900/90 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
            🧠
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
            {t('pillar_onet_title', '30-Feature O*NET Engine')}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t('pillar_onet_desc', 'Evaluates Holland RIASEC interests, foundational skills, cognitive abilities, and domain knowledge against real-world occupation vectors.')}
          </p>
          <div className="pt-2">
            <span className="text-xs text-blue-400 font-semibold flex items-center gap-1 group-hover:underline">
              {t('pillar_onet_badge', 'Random Forest & Cosine Similarity →')}
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="card space-y-4 group hover:border-indigo-500/50 hover:bg-slate-900/90 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
            ⚡
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
            {t('pillar_gap_title', 'Skill Gap Delta Analysis')}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t('pillar_gap_desc', 'Instantly benchmark your current competencies against your target role. Pinpoint exact missing skills and get direct links to industry certifications.')}
          </p>
          <div className="pt-2">
            <span className="text-xs text-indigo-400 font-semibold flex items-center gap-1 group-hover:underline">
              {t('pillar_gap_badge', 'Instant Competency Scoring →')}
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="card space-y-4 group hover:border-purple-500/50 hover:bg-slate-900/90 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
            🗺️
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
            {t('pillar_roadmap_title', '6-Month Dynamic Roadmaps')}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t('pillar_roadmap_desc', 'Receive structured 4-phase learning milestones with recommended projects, study resources, and progress tracking checklists.')}
          </p>
          <div className="pt-2">
            <span className="text-xs text-purple-400 font-semibold flex items-center gap-1 group-hover:underline">
              {t('pillar_roadmap_badge', 'Interactive Milestone Tracker →')}
            </span>
          </div>
        </div>

      </div>

      {/* Quick Access Dashboard Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-slate-900/80 border border-blue-500/30 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left z-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
            {t('hub_tag', 'Centralized Student Hub')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t('hub_title', 'Manage All Your Career Goals in One Place')}</h2>
          <p className="text-sm text-slate-300 max-w-xl">
            {t('hub_desc', 'Save bookmarked careers, track active learning roadmaps, log milestone completions, and view your psychometric assessment history.')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto z-10">
          <Link to="/dashboard" className="btn w-full sm:w-auto py-3 px-6 text-sm">
            {t('hub_open_btn', 'Open Student Dashboard')}
          </Link>
          <Link to="/quiz" className="btn-secondary w-full sm:w-auto py-3 px-6 text-sm">
            {t('hub_take_btn', 'Take Assessment')}
          </Link>
        </div>
      </div>

    </div>
  )
}