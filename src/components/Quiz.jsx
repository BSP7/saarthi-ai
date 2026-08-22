import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import assessmentData from '../data/assessment_v2_questions.json'
import { calculateV2Profile } from '../utils/assessmentScorerV2'

const SECTIONS = [
  { id: 'interests', title: 'RIASEC Career Interests', icon: '🎯', desc: 'Discover your passion across Realistic, Investigative, Artistic, Social, Enterprising & Conventional domains.', start: 0, end: 18 },
  { id: 'skills', title: 'Essential Workplace Skills', icon: '🛠️', desc: 'Assess your strengths in Critical Thinking, Programming, Active Listening, Problem Solving & Communication.', start: 18, end: 34 },
  { id: 'abilities', title: 'Cognitive & Analytical Abilities', icon: '🧠', desc: 'Evaluate your capacity for Deductive & Inductive Reasoning, Mathematical Reasoning & Information Ordering.', start: 34, end: 50 },
  { id: 'knowledge', title: 'Domain Knowledge Areas', icon: '📚', desc: 'Gauge your familiarity with Computers, Mathematics, Engineering, Business, Psychology & Healthcare.', start: 50, end: 66 }
]

export default function Quiz() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState({})

  // Try to recover state
  useEffect(() => {
    try {
      const savedAnswers = JSON.parse(sessionStorage.getItem('saarthi_v2_answers'))
      const savedStep = parseInt(sessionStorage.getItem('saarthi_v2_step'), 10)
      if (savedAnswers) setAnswers(savedAnswers)
      if (!isNaN(savedStep)) setCurrentStep(savedStep)
    } catch (e) {}
  }, [])

  const currentSection = SECTIONS[currentStep]
  const currentQuestions = assessmentData.questions.slice(currentSection.start, currentSection.end)

  const handleSelect = (qId, weight) => {
    setAnswers(prev => {
      const next = { ...prev, [qId]: weight }
      try { sessionStorage.setItem('saarthi_v2_answers', JSON.stringify(next)) } catch (e) {}
      return next
    })
  }

  const answeredInSection = currentQuestions.filter(q => answers[q.id] !== undefined).length
  const allCurrentAnswered = answeredInSection === currentQuestions.length

  const handleNext = () => {
    if (currentStep < SECTIONS.length - 1) {
      const nextStep = currentStep + 1
      setCurrentStep(nextStep)
      try { sessionStorage.setItem('saarthi_v2_step', nextStep.toString()) } catch (e) {}
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1
      setCurrentStep(prevStep)
      try { sessionStorage.setItem('saarthi_v2_step', prevStep.toString()) } catch (e) {}
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = () => {
    const featurePayload = calculateV2Profile(assessmentData.questions, answers)
    
    try { 
      sessionStorage.removeItem('saarthi_v2_answers')
      sessionStorage.removeItem('saarthi_v2_step')
    } catch (e) {}
    
    navigate('/result', { state: { payload: featurePayload } })
  }

  const options = [
    { label: t('quiz_strongly_disagree', 'Strongly Disagree'), weight: 1 },
    { label: t('quiz_disagree', 'Disagree'), weight: 2 },
    { label: t('quiz_neutral', 'Neutral'), weight: 3 },
    { label: t('quiz_agree', 'Agree'), weight: 4 },
    { label: t('quiz_strongly_agree', 'Strongly Agree'), weight: 5 }
  ]

  const overallProgress = Math.round(((Object.keys(answers).length) / assessmentData.questions.length) * 100)

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Header Stepper Card */}
      <div className="card-gradient space-y-4 border-slate-700/80">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-2xl shadow-inner">
              {currentSection.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-blue-400">
                  {t('quiz_section_title', 'Section')} {currentStep + 1} {t('quiz_of', 'of')} {SECTIONS.length}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs text-slate-400 font-semibold">
                  {answeredInSection} {t('quiz_of', 'of')} {currentQuestions.length} {t('quiz_answered', 'Answered')}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                {currentSection.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800 text-xs font-bold text-slate-300">
            <span>{t('quiz_overall_test', 'Overall Test')}:</span>
            <span className="text-blue-400 text-sm font-extrabold">{overallProgress}%</span>
          </div>
        </div>

        <p className="text-sm text-slate-300">
          {currentSection.desc}
        </p>

        {/* Dynamic Progress Bar */}
        <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
          <div 
            className="bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500 h-2.5 rounded-full transition-all duration-500 shadow-sm shadow-blue-500/50" 
            style={{ width: `${((currentStep + (answeredInSection / currentQuestions.length)) / SECTIONS.length) * 100}%` }}
          ></div>
        </div>

        {/* Section Steps Breadcrumbs */}
        <div className="grid grid-cols-4 gap-2 pt-2">
          {SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              onClick={() => {
                setCurrentStep(idx)
                try { sessionStorage.setItem('saarthi_v2_step', idx.toString()) } catch (e) {}
              }}
              className={`p-2 rounded-xl text-center text-xs font-semibold transition-all ${
                idx === currentStep
                  ? 'bg-blue-600/20 border border-blue-500/50 text-blue-300 shadow-sm'
                  : idx < currentStep
                  ? 'bg-slate-800/40 text-emerald-400 border border-emerald-500/20'
                  : 'bg-slate-950/40 text-slate-500 border border-slate-800/40'
              }`}
            >
              <div className="truncate">{sec.icon} {sec.title.split(' ')[0]}</div>
            </button>
          ))}
        </div>

      </div>

      {/* Question List */}
      <div className="space-y-6">
        {currentQuestions.map((q, qIndex) => {
          const isAnswered = answers[q.id] !== undefined
          return (
            <div 
              key={q.id} 
              className={`p-6 rounded-2xl border transition-all duration-300 ${
                isAnswered 
                  ? 'bg-slate-900/80 border-slate-800/90' 
                  : 'bg-slate-900/50 border-slate-800/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold">
                  {currentSection.start + qIndex + 1}
                </span>
                <div className="font-semibold text-base sm:text-lg text-slate-100 leading-snug">
                  {q.question}
                </div>
              </div>

              {/* 5-point Likert Options */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {options.map((opt) => {
                  const isSelected = answers[q.id] === opt.weight
                  return (
                    <label 
                      key={opt.weight} 
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-200 text-center ${
                        isSelected 
                          ? 'bg-blue-600/20 border-2 border-blue-500 text-white shadow-lg shadow-blue-500/20 ring-2 ring-blue-500/20' 
                          : 'bg-slate-950/70 border border-slate-800/80 text-slate-400 hover:border-slate-700 hover:bg-slate-800/50 hover:text-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        className="sr-only"
                        onChange={() => handleSelect(q.id, opt.weight)}
                        checked={isSelected}
                      />
                      <div className="text-lg font-bold mb-0.5">
                        {isSelected ? '✓' : opt.weight}
                      </div>
                      <div className="text-xs font-medium leading-tight">
                        {opt.label}
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="sticky bottom-4 z-30 p-4 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-slate-800 shadow-2xl flex items-center justify-between gap-4">
        <button 
          className="btn-secondary text-xs sm:text-sm py-2.5 px-5"
          onClick={handleBack}
          disabled={currentStep === 0}
        >
          {t('quiz_prev', '← Previous Section')}
        </button>

        <div className="hidden sm:block text-xs text-slate-400 font-medium">
          {answeredInSection} / {currentQuestions.length} {t('quiz_answered', 'answered')}
        </div>

        <button 
          className={`btn text-xs sm:text-sm py-2.5 px-6 ${
            !allCurrentAnswered ? 'opacity-50 cursor-not-allowed' : ''
          }`} 
          disabled={!allCurrentAnswered} 
          onClick={handleNext}
        >
          <span>{currentStep === SECTIONS.length - 1 ? t('quiz_generate', '✨ Generate Recommendations') : t('quiz_next', 'Next Section →')}</span>
        </button>
      </div>

    </div>
  )
}