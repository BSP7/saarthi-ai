import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import SkillGapModal from './SkillGapModal';

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'saved_careers' | 'roadmaps' | 'assessments'
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedCareerForGap, setSelectedCareerForGap] = useState(null);
  const [isGapModalOpen, setIsGapModalOpen] = useState(false);
  const [userFeatures, setUserFeatures] = useState({});

  useEffect(() => {
    try {
      const cachedResult = localStorage.getItem('saarthi_v2_dashboard');
      if (cachedResult) {
        const parsed = JSON.parse(cachedResult);
        if (parsed?.user_features) {
          setUserFeatures(parsed.user_features);
        }
      }
    } catch (e) {}

    fetchDashboardData();
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    setLoading(true);
    if (isAuthenticated) {
      try {
        const response = await apiClient.get('/v1/dashboard/summary');
        if (response.data?.status === 'success') {
          setDashboardData(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard summary:', err);
        loadGuestFallbackData();
      } finally {
        setLoading(false);
      }
    } else {
      loadGuestFallbackData();
      setLoading(false);
    }
  };

  const loadGuestFallbackData = () => {
    let savedCareers = [];
    let roadmaps = [];
    let assessments = [];
    let strengths = [];

    try {
      savedCareers = JSON.parse(localStorage.getItem('saarthi_saved_careers') || '[]');
      roadmaps = JSON.parse(localStorage.getItem('saarthi_guest_roadmaps') || '[]');
      
      const currentRoadmap = localStorage.getItem('saarthi_current_roadmap');
      if (currentRoadmap && roadmaps.length === 0) {
        roadmaps.push(JSON.parse(currentRoadmap));
      }

      const cachedResult = localStorage.getItem('saarthi_v2_dashboard');
      if (cachedResult) {
        const parsed = JSON.parse(cachedResult);
        if (parsed.strengths) strengths = parsed.strengths;
        if (parsed.careers) {
          assessments.push({
            id: 'local-1',
            completed_at: new Date().toISOString(),
            total_score: 85,
            top_career: parsed.careers[0]?.title || 'Software Developer'
          });
        }
      }
    } catch (e) {}

    setDashboardData({
      profile: {
        full_name: 'Guest Learner',
        email: 'guest@saarthi.ai',
        education_level: 'Student',
        career_interest: 'Technology & Applied Sciences',
        strengths: strengths
      },
      stats: {
        saved_careers_count: savedCareers.length,
        active_roadmaps_count: roadmaps.length,
        average_roadmap_progress: roadmaps.length > 0 ? 25.0 : 0.0,
        assessments_completed: assessments.length
      },
      saved_careers: savedCareers,
      roadmaps: roadmaps,
      assessments: assessments
    });
  };

  const handleRemoveSavedCareer = async (careerId, e) => {
    e.stopPropagation();
    if (isAuthenticated) {
      try {
        await apiClient.delete(`/v1/dashboard/saved-careers/${careerId}`);
        fetchDashboardData();
      } catch (err) {
        console.error('Failed to remove saved career:', err);
      }
    } else {
      try {
        const current = JSON.parse(localStorage.getItem('saarthi_saved_careers') || '[]');
        const updated = current.filter(c => c.id !== careerId && c.career_title !== careerId);
        localStorage.setItem('saarthi_saved_careers', JSON.stringify(updated));
        loadGuestFallbackData();
      } catch (e) {}
    }
  };

  const handleOpenSkillGap = (career) => {
    setSelectedCareerForGap({
      title: career.career_title || career.title,
      soc_code: career.soc_code,
      domain: career.domain,
      match_score: career.match_score
    });
    setIsGapModalOpen(true);
  };

  const handleGenerateRoadmap = (career) => {
    navigate('/roadmap', {
      state: {
        career: {
          title: career.career_title || career.title,
          soc_code: career.soc_code,
          domain: career.domain
        },
        features: userFeatures
      }
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-6">
        <div className="w-16 h-16 border-4 border-[#9E2E1E] border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-medium text-[#D8D7D2] animate-pulse">{t('dash_loading', 'Loading Your Student Dashboard...')}</div>
      </div>
    );
  }

  const profile = dashboardData?.profile || {};
  const stats = dashboardData?.stats || {};
  const savedCareers = dashboardData?.saved_careers || [];
  const roadmaps = dashboardData?.roadmaps || [];
  const assessments = dashboardData?.assessments || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#164346]/60 via-[#7B241E]/40 to-[#182B30] border border-[#9E2E1E]/30 rounded-3xl p-8 text-white shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-block bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] text-xs px-3 py-1 rounded-full uppercase tracking-wider font-extrabold">
            {t('dash_tag', 'Student Central Command')}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display">
            {t('dash_welcome', 'Welcome back')}, {profile.full_name || 'Student'}! 👋
          </h1>
          <p className="text-[#D8D7D2]/85 text-sm max-w-xl">
            {t('dash_subtitle', 'Track your psychometric assessment history, analyze target role skill gaps, and manage active learning milestones.')}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/quiz" className="btn text-xs py-2.5 px-4">
            {t('dash_retake_btn', '✍️ Retake Assessment')}
          </Link>
          <Link to="/profile" className="btn-secondary text-xs py-2.5 px-4">
            {t('dash_edit_profile_btn', '⚙️ Edit Profile')}
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#164346]/80 border border-[#D8D7D2]/15 p-5 rounded-2xl shadow-sm space-y-1">
          <div className="text-[#D8D7D2]/70 text-xs font-bold uppercase tracking-wider">{t('dash_stat_assessments', 'Assessments Taken')}</div>
          <div className="text-3xl font-extrabold text-[#D8D7D2]">{stats.assessments_completed || 0}</div>
          <div className="text-xs text-[#D8D7D2]/70">O*NET Psychometric Tests</div>
        </div>

        <div className="bg-[#164346]/80 border border-[#D8D7D2]/15 p-5 rounded-2xl shadow-sm space-y-1">
          <div className="text-[#D8D7D2]/70 text-xs font-bold uppercase tracking-wider">{t('dash_stat_saved', 'Saved Careers')}</div>
          <div className="text-3xl font-extrabold text-indigo-400">{stats.saved_careers_count || savedCareers.length}</div>
          <div className="text-xs text-[#D8D7D2]/70">Bookmarked Occupations</div>
        </div>

        <div className="bg-[#164346]/80 border border-[#D8D7D2]/15 p-5 rounded-2xl shadow-sm space-y-1">
          <div className="text-[#D8D7D2]/70 text-xs font-bold uppercase tracking-wider">{t('dash_stat_roadmaps', 'Active Roadmaps')}</div>
          <div className="text-3xl font-extrabold text-purple-400">{stats.active_roadmaps_count || roadmaps.length}</div>
          <div className="text-xs text-[#D8D7D2]/70">6-Month Curriculums</div>
        </div>

        <div className="bg-[#164346]/80 border border-[#D8D7D2]/15 p-5 rounded-2xl shadow-sm space-y-1">
          <div className="text-[#D8D7D2]/70 text-xs font-bold uppercase tracking-wider">{t('dash_stat_progress', 'Avg Progress')}</div>
          <div className="text-3xl font-extrabold text-emerald-400">{stats.average_roadmap_progress || 0}%</div>
          <div className="text-xs text-[#D8D7D2]/70">Milestones Completed</div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#D8D7D2]/15 gap-6 overflow-x-auto text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-1 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-[#9E2E1E] text-[#D8D7D2]'
              : 'border-transparent text-[#D8D7D2]/70 hover:text-[#D8D7D2]'
          }`}
        >
          {t('dash_tab_overview', '📊 Overview')}
        </button>
        <button
          onClick={() => setActiveTab('saved_careers')}
          className={`pb-3 px-1 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'saved_careers'
              ? 'border-[#9E2E1E] text-[#D8D7D2]'
              : 'border-transparent text-[#D8D7D2]/70 hover:text-[#D8D7D2]'
          }`}
        >
          {t('dash_tab_saved', '⭐ Saved Careers')} ({savedCareers.length})
        </button>
        <button
          onClick={() => setActiveTab('roadmaps')}
          className={`pb-3 px-1 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'roadmaps'
              ? 'border-[#9E2E1E] text-[#D8D7D2]'
              : 'border-transparent text-[#D8D7D2]/70 hover:text-[#D8D7D2]'
          }`}
        >
          {t('dash_tab_roadmaps', '🗺️ My Roadmaps')} ({roadmaps.length})
        </button>
        <button
          onClick={() => setActiveTab('assessments')}
          className={`pb-3 px-1 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'assessments'
              ? 'border-[#9E2E1E] text-[#D8D7D2]'
              : 'border-transparent text-[#D8D7D2]/70 hover:text-[#D8D7D2]'
          }`}
        >
          {t('dash_tab_history', '📝 Assessment History')} ({assessments.length})
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Strengths Card */}
            <div className="card space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>✨</span> {t('result_strengths_title', 'Your Verified Top Strengths')}
              </h2>
              {profile.strengths && profile.strengths.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.strengths.map((str, idx) => (
                    <span key={idx} className="badge-glow-green text-xs font-semibold py-1.5 px-3">
                      ✓ {str}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-[#D8D7D2]/70 text-sm py-4">
                  Take the career assessment to identify your 30-feature psychometric strengths.
                  <div className="mt-3">
                    <Link to="/quiz" className="text-[#D8D7D2] font-semibold hover:underline">
                      Start Assessment Now →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Next Steps */}
            <div className="card space-y-3 bg-gradient-to-br from-indigo-950/30 to-[#182B30]/90 border-indigo-900/50">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>🎯</span> {t('dash_action_items', 'Recommended Action Items')}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#D8D7D2]/85">
                <li className="flex items-start gap-2">
                  <span className="text-[#D8D7D2] font-bold">•</span>
                  <span>{t('dash_action_1', 'Explore Skill Gaps on your bookmarked careers to identify certification targets.')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#D8D7D2] font-bold">•</span>
                  <span>{t('dash_action_2', 'Complete current Month 1-2 Milestones in your active learning roadmap.')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#D8D7D2] font-bold">•</span>
                  <span>{t('dash_action_3', 'Keep your profile information updated for optimal recommendations.')}</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Recent Saved Careers Preview */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{t('dash_saved_bookmarks', 'Saved Career Bookmarks')}</h2>
              {savedCareers.length > 0 && (
                <button onClick={() => setActiveTab('saved_careers')} className="text-[#D8D7D2] text-sm font-semibold hover:underline">
                  {t('dash_view_all', 'View All')} ({savedCareers.length}) →
                </button>
              )}
            </div>

            {savedCareers.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {savedCareers.slice(0, 2).map((career, idx) => (
                  <div key={idx} className="card space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-white">{career.career_title}</h3>
                        <div className="text-xs text-[#D8D7D2] font-semibold">{career.domain}</div>
                      </div>
                      {career.match_score && (
                        <span className="bg-[#9E2E1E]/10 border border-[#9E2E1E]/30 text-[#D8D7D2] text-xs px-2.5 py-1 rounded-full font-bold">
                          {career.match_score}% Match
                        </span>
                      )}
                    </div>
                    <p className="text-[#D8D7D2]/70 text-xs line-clamp-2">{career.description}</p>
                    <div className="flex gap-2 pt-2 border-t border-[#D8D7D2]/15">
                      <button
                        onClick={() => handleOpenSkillGap(career)}
                        className="btn-outline text-xs py-1.5 px-3"
                      >
                        ⚡ Skill Gap
                      </button>
                      <button
                        onClick={() => handleGenerateRoadmap(career)}
                        className="btn text-xs py-1.5 px-3"
                      >
                        🗺️ Roadmap
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#164346]/50 border border-dashed border-[#D8D7D2]/15 rounded-2xl p-8 text-center space-y-3">
                <div className="text-3xl">📌</div>
                <div className="text-[#D8D7D2] font-bold">{t('dash_no_saved', 'No saved careers yet')}</div>
                <p className="text-[#D8D7D2]/70 text-sm max-w-md mx-auto">
                  Take the career assessment and click "Save Career" on any recommendation to keep it here.
                </p>
                <Link to="/result" className="btn inline-block text-xs py-2 px-4">
                  View Career Recommendations
                </Link>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab 2: Saved Careers */}
      {activeTab === 'saved_careers' && (
        <div className="space-y-6">
          {savedCareers.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {savedCareers.map((career, idx) => (
                <div key={idx} className="card space-y-4 relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-xl text-white">{career.career_title}</h3>
                      <div className="text-sm text-[#D8D7D2] font-semibold mt-0.5">{career.domain}</div>
                    </div>
                    <button
                      onClick={(e) => handleRemoveSavedCareer(career.id || career.career_title, e)}
                      className="text-[#D8D7D2]/70 hover:text-red-400 p-1 transition-colors text-lg"
                      title="Remove Bookmark"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-[#D8D7D2]/85 text-sm leading-relaxed">{career.description}</p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#D8D7D2]/15 gap-2">
                    <button
                      onClick={() => handleOpenSkillGap(career)}
                      className="btn-outline text-xs py-2 px-3.5"
                    >
                      <span>⚡</span>
                      <span>{t('result_analyze_gap', 'Analyze Skill Gap')}</span>
                    </button>
                    <button
                      onClick={() => handleGenerateRoadmap(career)}
                      className="btn text-xs py-2 px-4 shadow-sm"
                    >
                      <span>🗺️</span>
                      <span>View Roadmap</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#164346]/50 border border-dashed border-[#D8D7D2]/15 rounded-2xl p-12 text-center space-y-3">
              <div className="text-4xl">⭐</div>
              <h3 className="text-lg font-bold text-white">Your Saved Careers will appear here</h3>
              <p className="text-[#D8D7D2]/70 text-sm max-w-md mx-auto">
                Explore recommended occupations and click the bookmark icon to save them for easy reference.
              </p>
              <Link to="/result" className="btn inline-block text-xs py-2 px-4 mt-2">
                Explore Recommended Careers
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Roadmaps */}
      {activeTab === 'roadmaps' && (
        <div className="space-y-6">
          {roadmaps.length > 0 ? (
            <div className="space-y-4">
              {roadmaps.map((rm, idx) => (
                <div key={idx} className="card space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-xs bg-purple-500/10 border border-purple-500/30 text-purple-400 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                        {rm.domain || 'Professional'}
                      </span>
                      <h3 className="text-2xl font-bold text-white mt-1">{rm.career_title}</h3>
                    </div>
                    <button
                      onClick={() => {
                        navigate('/roadmap', { state: { roadmapData: rm } });
                      }}
                      className="btn text-xs py-2 px-4 shadow-sm"
                    >
                      Open Interactive Timeline →
                    </button>
                  </div>

                  <p className="text-[#D8D7D2]/85 text-sm leading-relaxed">{rm.summary}</p>

                  <div className="space-y-2 pt-2 border-t border-[#D8D7D2]/15">
                    <div className="flex justify-between text-xs font-bold text-[#D8D7D2]/70 uppercase tracking-wider">
                      <span>Curriculum Progress</span>
                      <span className="text-[#D8D7D2]">{rm.progress_percentage || 0}% Complete</span>
                    </div>
                    <div className="w-full bg-[#182B30] rounded-full h-2.5 overflow-hidden border border-[#D8D7D2]/15">
                      <div
                        className="bg-gradient-to-r from-[#9E2E1E] to-[#7B241E] h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${rm.progress_percentage || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#164346]/50 border border-dashed border-[#D8D7D2]/15 rounded-2xl p-12 text-center space-y-3">
              <div className="text-4xl">🗺️</div>
              <h3 className="text-lg font-bold text-white">No Learning Roadmaps Generated Yet</h3>
              <p className="text-[#D8D7D2]/70 text-sm max-w-md mx-auto">
                Generate personalized month-by-month learning roadmaps from your career recommendation results.
              </p>
              <Link to="/result" className="btn inline-block text-xs py-2 px-4 mt-2">
                Generate a Roadmap Now
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Assessment History */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          {assessments.length > 0 ? (
            <div className="card p-0 overflow-hidden divide-y divide-slate-800">
              {assessments.map((a, idx) => (
                <div key={idx} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-[#164346]/30 transition-colors">
                  <div>
                    <div className="font-bold text-white">30-Feature Psychometric Assessment V2</div>
                    <div className="text-xs text-[#D8D7D2]/70 mt-1">
                      Completed on {new Date(a.completed_at).toLocaleDateString()} at {new Date(a.completed_at).toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/result"
                      className="btn-outline text-xs py-2 px-3.5"
                    >
                      View Results
                    </Link>
                    <Link
                      to="/quiz"
                      className="btn-secondary text-xs py-2 px-3.5"
                    >
                      Retake Test
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#164346]/50 border border-dashed border-[#D8D7D2]/15 rounded-2xl p-12 text-center space-y-3">
              <div className="text-4xl">📝</div>
              <h3 className="text-lg font-bold text-white">No Assessment Records Found</h3>
              <p className="text-[#D8D7D2]/70 text-sm max-w-md mx-auto">
                Complete the 66-question career assessment to discover your top domains and matched occupations.
              </p>
              <Link to="/quiz" className="btn inline-block text-xs py-2 px-4 mt-2">
                Take Career Assessment
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Skill Gap Analysis Modal */}
      {isGapModalOpen && selectedCareerForGap && (
        <SkillGapModal
          isOpen={isGapModalOpen}
          onClose={() => setIsGapModalOpen(false)}
          career={selectedCareerForGap}
          userFeatures={userFeatures}
          onGenerateRoadmap={handleGenerateRoadmap}
        />
      )}

    </div>
  );
}
