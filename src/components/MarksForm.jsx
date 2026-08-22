import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function MarksForm({ onContinue }) {
  const { t } = useTranslation()

  const [marks, setMarks] = useState({ math: '', science: '', english: '', secondLanguage: '' })
  const [goal, setGoal] = useState('engineering')
  const [secondLanguage, setSecondLanguage] = useState('kannada')

  const handleChange = (e) => {
    const { name, value } = e.target
    setMarks((m) => ({ ...m, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const normalizedMarks = Object.fromEntries(Object.entries(marks).map(([k,v]) => [k, Number(v) || 0]))
    const payload = { marks: normalizedMarks, goal, secondLanguage }
    try { sessionStorage.setItem('saarthi_state', JSON.stringify({ mode: 'studying', payload })) } catch (e) { /* ignore */ }
    onContinue(payload)
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <form onSubmit={handleSubmit} className="card-gradient space-y-6">
        <div>
          <span className="badge-glow-blue text-xs mb-2">Academic Assessment Pathway</span>
          <h2 className="text-2xl font-extrabold text-white font-display">{t('enter_marks')}</h2>
          <p className="text-xs text-slate-400 mt-1">Provide your recent academic scores to calibrate initial career alignments.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="math">{t('math')} (0-100)</label>
            <input id="math" name="math" type="number" min="0" max="100" className="input" placeholder="e.g. 85" value={marks.math} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="science">{t('science')} (0-100)</label>
            <input id="science" name="science" type="number" min="0" max="100" className="input" placeholder="e.g. 90" value={marks.science} onChange={handleChange} required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="english">{t('english')} (0-100)</label>
            <input id="english" name="english" type="number" min="0" max="100" className="input" placeholder="e.g. 80" value={marks.english} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="secondLanguage">{t('second_language')}</label>
            <select id="secondLanguage" className="select w-full" value={secondLanguage} onChange={(e) => setSecondLanguage(e.target.value)}>
              <option value="kannada" className="bg-slate-900">{t('kannada')}</option>
              <option value="hindi" className="bg-slate-900">{t('hindi')}</option>
              <option value="telugu" className="bg-slate-900">{t('telugu')}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="goal">{t('desired_goal')}</label>
          <select id="goal" className="select w-full" value={goal} onChange={(e) => setGoal(e.target.value)}>
            <option value="engineering" className="bg-slate-900">{t('engineering')}</option>
            <option value="medicine" className="bg-slate-900">{t('medicine')}</option>
            <option value="commerce" className="bg-slate-900">{t('commerce')}</option>
            <option value="arts" className="bg-slate-900">{t('arts')}</option>
          </select>
        </div>

        <button className="btn w-full py-3" type="submit">
          <span>{t('start_quiz')}</span>
          <span>→</span>
        </button>
      </form>
    </div>
  )
}