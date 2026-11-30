import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { generateOfflineRoadmap } from '../utils/offlineEngine';

export default function RoadmapView() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState(null);
  const [error, setError] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (state?.roadmapData) {
      setRoadmap(state.roadmapData);
      setLoading(false);
      return;
    }

    const career = state?.career;
    const features = state?.features;

    if (!career) {
      try {
        const cached = localStorage.getItem('saarthi_current_roadmap');
        if (cached) {
          setRoadmap(JSON.parse(cached));
          setLoading(false);
          return;
        }
      } catch (e) {}

      navigate('/result');
      return;
    }

    const generate = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.post('/v2/roadmap/generate', {
          career_title: career.title || career.career_title,
          soc_code: career.soc_code,
          domain: career.domain,
          features: features || {},
          duration_months: 6
        });

        if (response.data?.status === 'success') {
          setRoadmap(response.data.data);
          try {
            localStorage.setItem('saarthi_current_roadmap', JSON.stringify(response.data.data));
          } catch (e) {}
        } else {
          setError('Failed to generate roadmap.');
        }
      } catch (err) {
        console.warn('Backend unreachable, using offline roadmap generator:', err.message);
        const offlineRoadmap = generateOfflineRoadmap(career, features || {});
        setRoadmap(offlineRoadmap);
        try {
          localStorage.setItem('saarthi_current_roadmap', JSON.stringify(offlineRoadmap));
        } catch (e) {}
      } finally {
        setLoading(false);
      }
    };

    generate();
  }, [state, navigate]);

  const toggleStep = async (stepOrder) => {
    if (!roadmap) return;
    const updatedSteps = roadmap.steps.map(step => {
      if (step.step_order === stepOrder) {
        return { ...step, is_completed: !step.is_completed };
      }
      return step;
    });

    const updatedRoadmap = { ...roadmap, steps: updatedSteps };
    setRoadmap(updatedRoadmap);

    try {
      localStorage.setItem('saarthi_current_roadmap', JSON.stringify(updatedRoadmap));
    } catch (e) {}

    const targetStep = updatedSteps.find(s => s.step_order === stepOrder);
    if (isAuthenticated && targetStep?.id) {
      try {
        await apiClient.patch(`/v2/roadmap/step/${targetStep.id}/toggle`);
      } catch (err) {
        console.error('Failed to sync step toggle with backend', err);
      }
    }
  };

  const handleSaveToDashboard = async () => {
    if (!roadmap) return;
    setSaving(true);
    try {
      if (isAuthenticated) {
        await apiClient.post('/v2/roadmap/save', { roadmap });
      } else {
        const userRoadmaps = JSON.parse(localStorage.getItem('saarthi_guest_roadmaps') || '[]');
        userRoadmaps.push(roadmap);
        localStorage.setItem('saarthi_guest_roadmaps', JSON.stringify(userRoadmaps));
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      console.error('Save roadmap error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-6">
        <div className="w-16 h-16 border-4 border-[#9E2E1E] border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-medium text-[#D8D7D2] animate-pulse">
          Synthesizing Dynamic Career Roadmap & Learning Path...
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="card max-w-xl mx-auto text-center space-y-4 py-12">
        <div className="text-4xl">⚠️</div>
        <h2 className="text-2xl font-bold text-white">Unable to load roadmap</h2>
        <p className="text-[#D8D7D2]/70">{error || 'Please try selecting a career again.'}</p>
        <button onClick={() => navigate('/result')} className="btn">
          Back to Career Recommendations
        </button>
      </div>
    );
  }

  const completedSteps = roadmap.steps.filter(s => s.is_completed).length;
  const totalSteps = roadmap.steps.length;
  const progressPercent = Math.round((completedSteps / (totalSteps > 0 ? totalSteps : 1)) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#164346]/60 via-[#7B241E]/50 to-purple-900/60 border border-[#9E2E1E]/30 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#9E2E1E]/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-[#9E2E1E]/20 border border-[#9E2E1E]/30 text-[#D8D7D2] text-xs px-3 py-1 rounded-full uppercase tracking-wider font-extrabold">
                {roadmap.domain}
              </span>
              <span className="text-xs text-blue-200 font-semibold">
                • {roadmap.duration_months} {t('roadmap_curriculum', 'Months Full Curriculum')}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold font-display">{roadmap.career_title}</h1>
            <p className="text-[#D8D7D2]/85 max-w-2xl text-sm leading-relaxed">
              {roadmap.summary}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <button
              onClick={handleSaveToDashboard}
              disabled={saving || savedSuccess}
              className={`w-full sm:w-auto btn text-xs py-2.5 px-5 transition-all ${
                savedSuccess
                  ? 'bg-emerald-600 text-white'
                  : ''
              }`}
            >
              <span>{savedSuccess ? '✓' : '⭐'}</span>
              <span>{savedSuccess ? t('roadmap_saved_dashboard', 'Saved to Dashboard!') : saving ? 'Saving...' : t('roadmap_save_dashboard', 'Save to Dashboard')}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto btn-secondary text-xs py-2.5 px-4"
            >
              🖨️ {t('roadmap_print', 'Print / PDF')}
            </button>
          </div>
        </div>

        {/* Progress bar inside banner */}
        <div className="mt-8 pt-6 border-t border-[#D8D7D2]/25/60">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2 text-[#D8D7D2]/85">
            <span>{t('roadmap_completion', 'Overall Roadmap Completion')}</span>
            <span className="text-[#D8D7D2]">{completedSteps} of {totalSteps} {t('roadmap_milestones_done', 'Milestones Done')} ({progressPercent}%)</span>
          </div>
          <div className="w-full bg-[#182B30]/80 rounded-full h-3 overflow-hidden border border-[#D8D7D2]/15">
            <div 
              className="bg-gradient-to-r from-[#9E2E1E] to-emerald-400 h-3 rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Navigation Breadcrumb */}
      <div className="flex justify-between items-center px-1">
        <Link to="/result" className="text-[#D8D7D2] hover:text-[#D8D7D2] font-semibold text-sm flex items-center gap-1">
          {t('roadmap_back_recs', '← Back to Recommendations')}
        </Link>
        <Link to="/dashboard" className="text-[#D8D7D2]/70 hover:text-[#D8D7D2] font-semibold text-sm">
          {t('roadmap_go_dashboard', 'Go to Student Dashboard →')}
        </Link>
      </div>

      {/* Step-by-Step Timeline */}
      <div className="space-y-6">
        {roadmap.steps.map((step) => (
          <div 
            key={step.step_order}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              step.is_completed 
                ? 'bg-[#164346]/90 border-emerald-500/40 shadow-lg shadow-emerald-500/5' 
                : 'bg-[#164346]/80 border-[#D8D7D2]/15 shadow-sm hover:border-[#D8D7D2]/25'
            }`}
          >
            {/* Step Card Header */}
            <div className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#182B30]/50 border-b border-[#D8D7D2]/15/80">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleStep(step.step_order)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition-all mt-0.5 ${
                    step.is_completed 
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30' 
                      : 'border-2 border-[#D8D7D2]/25 hover:border-[#9E2E1E] text-[#D8D7D2]/70'
                  }`}
                  title="Toggle milestone completion"
                >
                  {step.is_completed ? '✓' : step.step_order}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#D8D7D2] bg-[#9E2E1E]/10 border border-[#9E2E1E]/20 px-2.5 py-0.5 rounded-md">
                      {step.month_timeline}
                    </span>
                    <span className="text-xs text-[#D8D7D2]/70 font-medium">
                      {step.phase_name}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                </div>
              </div>

              <button
                onClick={() => toggleStep(step.step_order)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  step.is_completed 
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20' 
                    : 'bg-[#164346] text-[#D8D7D2]/85 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {step.is_completed ? t('roadmap_completed', '✓ Milestone Completed') : t('roadmap_mark_completed', 'Mark Completed')}
              </button>
            </div>

            {/* Step Card Body */}
            <div className="p-6 space-y-6">
              <p className="text-[#D8D7D2]/85 leading-relaxed text-sm">
                {step.description}
              </p>

              {/* Topics & Skills Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Key Topics */}
                <div className="bg-[#182B30]/60 rounded-2xl p-4 border border-[#D8D7D2]/15">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#D8D7D2]/85 mb-3 flex items-center gap-1.5">
                    <span>📚</span> {t('roadmap_topics_title', 'Key Topics & Concepts')}
                  </h4>
                  <ul className="space-y-2 text-sm text-[#D8D7D2]/85">
                    {step.topics?.map((topic, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#D8D7D2] mt-0.5 font-bold">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Practical Projects */}
                <div className="bg-indigo-950/20 rounded-2xl p-4 border border-indigo-900/40">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-300 mb-3 flex items-center gap-1.5">
                    <span>🛠️</span> {t('roadmap_projects_title', 'Hands-on Practice & Projects')}
                  </h4>
                  <ul className="space-y-2 text-sm text-[#D8D7D2]">
                    {step.projects?.map((proj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-400 mt-0.5 font-bold">⚡</span>
                        <span>{proj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Resources & Recommended Certifications */}
              {step.resources?.length > 0 && (
                <div className="pt-3 border-t border-[#D8D7D2]/15/80">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#D8D7D2]/70 mb-2">
                    {t('roadmap_resources_title', 'Recommended Learning Resources & Documentation')}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {step.resources.map((res, idx) => (
                      <a
                        key={idx}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#182B30] border border-[#D8D7D2]/15 hover:border-[#9E2E1E]/50 text-[#D8D7D2] hover:text-[#D8D7D2] text-xs font-semibold transition-colors"
                      >
                        <span>📖</span>
                        <span>{res.name}</span>
                        <span className="text-[10px] text-[#D8D7D2]/70">({res.type}) ↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="card text-center space-y-4 bg-gradient-to-br from-[#164346]/40 via-[#182B30] to-[#7B241E]/40 border-[#9E2E1E]/30 py-8">
        <h3 className="text-2xl font-bold text-white">{t('roadmap_cta_title', 'Ready to track your career journey?')}</h3>
        <p className="text-[#D8D7D2]/85 text-sm max-w-lg mx-auto">
          {t('roadmap_cta_desc', 'Save this roadmap to your Student Dashboard to log milestone completions, revisit resources, and monitor your progress over the next 6 months.')}
        </p>
        <div className="flex justify-center gap-4 pt-2">
          <button onClick={handleSaveToDashboard} className="btn">
            {savedSuccess ? t('roadmap_saved_dashboard', 'Saved to Dashboard!') : t('roadmap_save_dashboard', 'Save Roadmap to Profile')}
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">
            {t('roadmap_go_dashboard', 'View My Dashboard')}
          </button>
        </div>
      </div>

    </div>
  );
}
