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
  const sectionTitle = t(`quiz_sec_${currentSection.id}_title`, currentSection.title)
  const sectionDesc = t(`quiz_sec_${currentSection.id}_desc`, currentSection.desc)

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
      <div className="card-gradient space-y-4 border-[#D8D7D2]/25/80">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 flex items-center justify-center text-2xl shadow-inner">
              {currentSection.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#D8D7D2]">
                  {t('quiz_section_title', 'Section')} {currentStep + 1} {t('quiz_of', 'of')} {SECTIONS.length}
                </span>
                <span className="text-xs text-[#D8D7D2]/50">•</span>
                <span className="text-xs text-[#D8D7D2]/70 font-semibold">
                  {answeredInSection} {t('quiz_of', 'of')} {currentQuestions.length} {t('quiz_answered', 'Answered')}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                {sectionTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#182B30]/80 px-4 py-2 rounded-xl border border-[#D8D7D2]/15 text-xs font-bold text-[#D8D7D2]/85">
            <span>{t('quiz_overall_test', 'Overall Test')}:</span>
            <span className="text-[#D8D7D2] text-sm font-extrabold">{overallProgress}%</span>
          </div>
        </div>

        <p className="text-sm text-[#D8D7D2]/85">
          {sectionDesc}
        </p>

        {/* Dynamic Progress Bar */}
        <div className="w-full bg-[#182B30] rounded-full h-2.5 overflow-hidden border border-[#D8D7D2]/15">
          <div 
            className="bg-gradient-to-r from-[#9E2E1E] via-indigo-500 to-purple-500 h-2.5 rounded-full transition-all duration-500 shadow-sm shadow-[#7B241E]/50" 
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
                  ? 'bg-[#9E2E1E]/20 border border-[#9E2E1E]/50 text-[#D8D7D2] shadow-sm'
                  : idx < currentStep
                  ? 'bg-[#164346]/40 text-emerald-400 border border-emerald-500/20'
                  : 'bg-[#182B30]/40 text-[#D8D7D2]/50 border border-[#D8D7D2]/15/40'
              }`}
            >
              <div className="truncate">{sec.icon} {t(`quiz_sec_${sec.id}_short`, sec.title.split(' ')[0])}</div>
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
                  ? 'bg-[#164346]/80 border-[#D8D7D2]/15/90' 
                  : 'bg-[#164346]/50 border-[#D8D7D2]/15/60 hover:border-[#D8D7D2]/25'
              }`}
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-[#164346] border border-[#D8D7D2]/25 text-[#D8D7D2]/85 flex items-center justify-center text-xs font-bold">
                  {currentSection.start + qIndex + 1}
                </span>
                <div className="font-semibold text-base sm:text-lg text-[#D8D7D2] leading-snug">
                  {t(`quiz_q_${q.id}`, q.question)}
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
                          ? 'bg-[#9E2E1E]/20 border-2 border-[#9E2E1E] text-white shadow-lg shadow-[#7B241E]/20 ring-2 ring-blue-500/20' 
                          : 'bg-[#182B30]/70 border border-[#D8D7D2]/15/80 text-[#D8D7D2]/70 hover:border-[#D8D7D2]/25 hover:bg-[#164346]/50 hover:text-[#D8D7D2]'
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
      <div className="sticky bottom-4 z-30 p-4 rounded-2xl bg-[#182B30]/90 backdrop-blur-xl border border-[#D8D7D2]/15 shadow-2xl flex items-center justify-between gap-4">
        <button 
          className="btn-secondary text-xs sm:text-sm py-2.5 px-5"
          onClick={handleBack}
          disabled={currentStep === 0}
        >
          {t('quiz_prev', '← Previous Section')}
        </button>

        <div className="hidden sm:block text-xs text-[#D8D7D2]/70 font-medium">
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