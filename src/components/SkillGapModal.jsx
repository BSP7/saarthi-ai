import React, { useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import { useTranslation } from 'react-i18next';
import { analyzeOfflineSkillGap } from '../utils/offlineEngine';

export default function SkillGapModal({ isOpen, onClose, career, userFeatures, onGenerateRoadmap }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [gapData, setGapData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !career) return;

    const fetchSkillGap = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.post('/v2/recommendation/skill-gap', {
          soc_code: career.soc_code,
          career_title: career.title,
          features: userFeatures || {}
        });

        if (response.data?.status === 'success') {
          setGapData(response.data.data);
        } else {
          setError('Could not calculate skill gap data.');
        }
      } catch (err) {
        console.warn('Backend unreachable, using offline skill gap engine:', err.message);
        setGapData(analyzeOfflineSkillGap(career, userFeatures || {}));
      } finally {
        setLoading(false);
      }
    };

    fetchSkillGap();
  }, [isOpen, career, userFeatures]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-[#164346] border border-[#D8D7D2]/25/90 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden text-[#D8D7D2]">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#164346] via-indigo-950 to-[#182B30] p-6 border-b border-[#D8D7D2]/15 flex justify-between items-start">
          <div>
            <span className="inline-block bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] text-xs px-3 py-1 rounded-full uppercase tracking-wider font-extrabold mb-2">
              {t('gap_modal_tag', 'Skill Gap & Competency Benchmark')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{career?.title}</h2>
            <p className="text-[#D8D7D2]/70 text-sm mt-1">{gapData?.domain || career?.domain}</p>
          </div>
          <button 
            onClick={onClose}
            className="text-[#D8D7D2]/70 hover:text-white bg-[#164346] hover:bg-slate-700 p-2 rounded-xl transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-[#9E2E1E] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[#D8D7D2]/70 font-medium animate-pulse">Benchmarking 30 features against national career data...</p>
            </div>
          ) : error ? (
            <div className="p-6 text-center space-y-3">
              <div className="text-4xl">⚠️</div>
              <p className="text-red-400 font-medium">{error}</p>
              <button onClick={onClose} className="btn-secondary">
                {t('gap_close_btn', 'Close')}
              </button>
            </div>
          ) : gapData ? (
            <>
              {/* Readiness Score Card */}
              <div className="bg-gradient-to-br from-[#164346]/40 to-[#7B241E]/40 border border-[#9E2E1E]/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[#D8D7D2] uppercase tracking-widest">{t('gap_overall_readiness', 'Overall Role Readiness')}</div>
                  <p className="text-[#D8D7D2]/85 text-sm mt-1 leading-relaxed">{gapData.summary}</p>
                </div>
                <div className="flex flex-col items-center justify-center bg-[#164346]/90 shadow-md border border-[#9E2E1E]/40 rounded-2xl px-6 py-3 min-w-[130px]">
                  <span className="text-3xl font-extrabold text-[#D8D7D2]">{gapData.readiness_percentage}%</span>
                  <span className="text-xs text-[#D8D7D2]/70 font-semibold">{t('gap_readiness_match', 'Readiness Match')}</span>
                </div>
              </div>

              {/* Strengths & Gaps Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Strengths */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold text-lg">✓</span>
                    <h3 className="font-bold text-white text-base">{t('gap_strengths_title', 'Your Key Strengths')}</h3>
                  </div>
                  <div className="space-y-2">
                    {gapData.strengths?.length > 0 ? (
                      gapData.strengths.map((s, idx) => (
                        <div key={idx} className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3">
                          <div className="flex justify-between text-sm font-medium text-emerald-300">
                            <span>{s.feature}</span>
                            <span>Score: {s.user_score}/10</span>
                          </div>
                          <div className="w-full bg-[#164346] rounded-full h-1.5 mt-2">
                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(s.user_score / 10) * 100}%` }}></div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[#D8D7D2]/50 italic">No direct strength matches detected yet.</p>
                    )}
                  </div>
                </div>

                {/* Critical Gaps */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-bold text-lg">⚡</span>
                    <h3 className="font-bold text-white text-base">{t('gap_develop_title', 'Skills to Develop')}</h3>
                  </div>
                  <div className="space-y-2">
                    {gapData.skill_gaps?.length > 0 ? (
                      gapData.skill_gaps.map((g, idx) => (
                        <div key={idx} className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
                          <div className="flex justify-between text-sm font-medium text-amber-300">
                            <span>{g.feature}</span>
                            <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-bold">
                              Gap: -{g.gap}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs text-[#D8D7D2]/70 mt-1">
                            <span>Your Level: {g.user_score}</span>
                            <span>Required: {g.required_score}</span>
                          </div>
                          <div className="w-full bg-[#164346] rounded-full h-1.5 mt-1.5">
                            <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(g.user_score / 10) * 100}%` }}></div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[#D8D7D2]/50 italic">No severe gaps detected! You are well-aligned.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Recommended Certifications */}
              {gapData.recommended_certifications?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-white flex items-center gap-2 text-base">
                    <span>🎓</span> {t('gap_certifications_title', 'Recommended Certifications & Credentials')}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {gapData.recommended_certifications.map((cert, idx) => (
                      <a 
                        key={idx} 
                        href={cert.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex flex-col justify-between p-3.5 bg-[#182B30]/70 border border-[#D8D7D2]/15 rounded-2xl hover:border-[#9E2E1E]/50 hover:bg-[#164346] transition-all group"
                      >
                        <div>
                          <div className="font-bold text-white group-hover:text-[#D8D7D2] text-sm transition-colors">{cert.name}</div>
                          <div className="text-xs text-[#D8D7D2]/70 mt-0.5">Issuer: {cert.issuer}</div>
                        </div>
                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#D8D7D2]/15">
                          <span className="text-[11px] bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] px-2 py-0.5 rounded font-semibold">{cert.level}</span>
                          <span className="text-xs text-[#D8D7D2] font-semibold group-hover:underline">Explore ↗</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Plan */}
              {gapData.action_advice?.length > 0 && (
                <div className="bg-[#182B30]/70 rounded-2xl p-4 border border-[#D8D7D2]/15 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#D8D7D2]/70">{t('gap_action_plan', 'Action Plan Recommendations')}</h4>
                  <ul className="space-y-1.5 text-sm text-[#D8D7D2]/85">
                    {gapData.action_advice.map((adv, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#D8D7D2] font-bold">•</span>
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#182B30]/90 border-t border-[#D8D7D2]/15 flex flex-col sm:flex-row justify-between items-center gap-3">
          <button 
            onClick={onClose}
            className="w-full sm:w-auto btn-secondary text-xs py-2.5 px-5"
          >
            {t('gap_close_btn', 'Close')}
          </button>
          <button 
            onClick={() => {
              onClose();
              if (onGenerateRoadmap) onGenerateRoadmap(career);
            }}
            className="w-full sm:w-auto btn text-xs py-2.5 px-6"
          >
            <span>🗺️</span>
            <span>{t('gap_generate_roadmap_btn', 'Generate 6-Month Learning Roadmap')}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
