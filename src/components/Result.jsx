import React, { useEffect, useState } from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import apiClient from '../services/apiClient'
import { useAuth } from '../contexts/AuthContext'
import SkillGapModal from './SkillGapModal'
import { generateOfflineRecommendations } from '../utils/offlineEngine'

export default function Result() {
  const { t } = useTranslation()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  
  const [loading, setLoading] = useState(true)
  const [loadingText, setLoadingText] = useState('Analyzing Your 30-Feature Profile...')
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  const [featurePayload, setFeaturePayload] = useState(null)
  
  // Skill Gap Modal state
  const [selectedCareerForGap, setSelectedCareerForGap] = useState(null)
  const [isGapModalOpen, setIsGapModalOpen] = useState(false)
  const [savedStatus, setSavedStatus] = useState({})

  useEffect(() => {
    let payload = state?.payload
    if (!payload) {
      try {
        const cached = localStorage.getItem('saarthi_v2_dashboard')
        if (cached) {
          const parsed = JSON.parse(cached)
          setResults(parsed)
          if (parsed.user_features) setFeaturePayload(parsed.user_features)
          setLoading(false)
          return
        }
      } catch (e) {}
    }

    if (!payload && !results) {
      navigate('/')
      return
    }

    if (payload) {
      setFeaturePayload(payload)
      generateRecommendations(payload)
    }
  }, [state, navigate])

  const generateRecommendations = async (features) => {
    try {
      setTimeout(() => setLoadingText('Evaluating O*NET Occupation Vectors...'), 1000)
      setTimeout(() => setLoadingText('Synthesizing Machine Learning Recommendations...'), 2000)

      const response = await apiClient.post('/v2/recommendation/generate', {
        user_id: "user-" + Math.random().toString(36).substring(7),
        features: features
      })

      const data = response.data
      
      if (data.status === 'error') {
        throw new Error(data.results?.error || 'Unknown error occurred')
      }

      const enrichedResults = { ...data.results, user_features: features }
      setResults(enrichedResults)
      
      try {
        localStorage.setItem('saarthi_v2_dashboard', JSON.stringify(enrichedResults))
      } catch (e) {}
      
    } catch (err) {
      console.warn('Backend unreachable, using offline recommendation engine:', err.message)
      const offlineResults = { ...generateOfflineRecommendations(features), user_features: features }
      setResults(offlineResults)
      try {
        localStorage.setItem('saarthi_v2_dashboard', JSON.stringify(offlineResults))
      } catch (e) {}
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCareer = async (career, idx) => {
    setSavedStatus(prev => ({ ...prev, [idx]: 'saving' }))
    try {
      if (isAuthenticated) {
        await apiClient.post('/v1/dashboard/saved-careers', {
          soc_code: career.soc_code,
          career_title: career.title,
          domain: career.domain,
          description: career.description,
          match_score: career.match_score
        })
      } else {
        const currentSaved = JSON.parse(localStorage.getItem('saarthi_saved_careers') || '[]');
        if (!currentSaved.some(c => c.career_title === career.title)) {
          currentSaved.push({
            id: 'local-' + Date.now(),
            career_title: career.title,
            soc_code: career.soc_code,
            domain: career.domain,
            description: career.description,
            match_score: career.match_score,
            saved_at: new Date().toISOString()
          })
          localStorage.setItem('saarthi_saved_careers', JSON.stringify(currentSaved))
        }
      }
      setSavedStatus(prev => ({ ...prev, [idx]: 'saved' }))
    } catch (err) {
      console.error('Failed to save career', err)
      setSavedStatus(prev => ({ ...prev, [idx]: 'error' }))
    }
  }

  const handleOpenSkillGap = (career) => {
    setSelectedCareerForGap(career)
    setIsGapModalOpen(true)
  }

  const handleGenerateRoadmap = (career) => {
    navigate('/roadmap', {
      state: {
        career: career,
        features: featurePayload || results?.user_features
      }
    })
  }

  const handleReset = () => {
    try {
      localStorage.removeItem('saarthi_v2_dashboard')
      sessionStorage.removeItem('saarthi_v2_answers')
      sessionStorage.removeItem('saarthi_v2_step')
    } catch (e) {}
    window.location.href = '/'
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-6">
        <div className="w-16 h-16 border-4 border-[#9E2E1E] border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-medium text-[#D8D7D2] animate-pulse">{loadingText}</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card max-w-xl mx-auto space-y-4 text-center py-12">
        <div className="text-4xl">⚠️</div>
        <h2 className="text-2xl font-bold text-white">{t('error_generic', 'Something went wrong')}</h2>
        <p className="text-[#D8D7D2]/70">{error}</p>
        <button className="btn mt-4" onClick={handleReset}>{t('try_again', 'Try Again')}</button>
      </div>
    )
  }

  if (!results) return null

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">
      
      {/* Header section */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] text-xs font-bold uppercase tracking-wider">
          {t('result_tag', 'AI Career Intelligence Output')}
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white font-display">
          {t('result_title', 'Your Personalized Career Report')}
        </h1>
        <p className="text-[#D8D7D2]/70 max-w-xl mx-auto text-sm sm:text-base">
          {t('result_subtitle', 'Computed across 30 psychometric dimensions using our trained Random Forest classifier and Cosine Similarity matcher.')}
        </p>
      </div>

      {/* Strengths Section */}
      <div className="card-gradient border-[#D8D7D2]/15 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span>✨</span> {t('result_strengths_title', 'Your Verified Top Strengths')}
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {results.strengths?.map((strength, idx) => (
            <span key={idx} className="badge-glow-green text-sm py-1.5 px-3.5">
              ✓ {strength}
            </span>
          ))}
        </div>
      </div>

      {/* Domains Section */}
      <div className="card-gradient border-[#D8D7D2]/15 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span>🎯</span> {t('result_domains_title', 'Top 3 Recommended Career Domains')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {results.top_domains?.map((domain, idx) => (
            <div key={idx} className="bg-[#182B30]/70 border border-[#D8D7D2]/15/80 rounded-2xl p-5 text-center hover:border-[#9E2E1E]/40 transition-colors">
              <div className="text-xs text-[#D8D7D2] font-extrabold uppercase tracking-widest mb-1.5">Rank #{idx + 1}</div>
              <div className="text-white font-bold text-base">{domain}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Careers Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-center border-b border-[#D8D7D2]/15 pb-3">
          <div>
            <h2 className="text-2xl font-extrabold text-white">{t('result_occupations_title', 'Top 5 Matched Occupations')}</h2>
            <p className="text-xs text-[#D8D7D2]/70 mt-0.5">{t('result_occupations_subtitle', 'Ranked by Cosine Similarity against the O*NET National Career Database')}</p>
          </div>
        </div>

        <div className="space-y-5">
          {results.careers?.map((career, idx) => (
            <div key={idx} className="card relative overflow-hidden space-y-5 hover:border-[#9E2E1E]/50 hover:bg-[#164346]/90 transition-all">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#9E2E1E] to-indigo-600"></div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-2xl font-extrabold text-white">{career.title}</h3>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#D8D7D2] mt-1">{career.domain}</div>
                </div>
                <div className="bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] px-4 py-1.5 rounded-full text-sm font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#7B241E]/10">
                  <span>🎯</span> {career.match_score}% {t('result_match', 'Match')}
                </div>
              </div>

              <p className="text-[#D8D7D2]/85 text-sm leading-relaxed">{career.description}</p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#D8D7D2]/15/80">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => handleOpenSkillGap(career)}
                    className="btn-outline text-xs py-2 px-4"
                  >
                    <span>⚡</span>
                    <span>{t('result_analyze_gap', 'Analyze Skill Gap')}</span>
                  </button>

                  <button
                    onClick={() => handleGenerateRoadmap(career)}
                    className="btn text-xs py-2 px-4 shadow-sm shadow-[#7B241E]/20"
                  >
                    <span>🗺️</span>
                    <span>{t('result_generate_roadmap', 'Generate 6-Month Roadmap')}</span>
                  </button>
                </div>

                <button
                  onClick={() => handleSaveCareer(career, idx)}
                  disabled={savedStatus[idx] === 'saved' || savedStatus[idx] === 'saving'}
                  className={`btn-secondary text-xs py-2 px-3.5 ${
                    savedStatus[idx] === 'saved'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : ''
                  }`}
                >
                  <span>{savedStatus[idx] === 'saved' ? '✓' : '⭐'}</span>
                  <span>{savedStatus[idx] === 'saved' ? t('result_bookmarked', 'Bookmarked') : savedStatus[idx] === 'saving' ? 'Saving...' : t('result_bookmark', 'Bookmark')}</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Global Bottom Actions */}
      <div className="flex flex-wrap justify-center gap-4 pt-4">
        <button className="btn py-3 px-6 text-sm" onClick={() => navigate('/dashboard')}>
          {t('result_go_dashboard', 'Go to Student Dashboard')}
        </button>
        <button className="btn-secondary py-3 px-6 text-sm" onClick={handleReset}>
          {t('result_retake', 'Retake Full Assessment')}
        </button>
      </div>

      {/* Skill Gap Analysis Modal */}
      {isGapModalOpen && selectedCareerForGap && (
        <SkillGapModal
          isOpen={isGapModalOpen}
          onClose={() => setIsGapModalOpen(false)}
          career={selectedCareerForGap}
          userFeatures={featurePayload || results?.user_features}
          onGenerateRoadmap={handleGenerateRoadmap}
        />
      )}

    </div>
  )
}