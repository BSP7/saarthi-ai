// Local offline fallback engine when backend API is unreachable

const CAREERS = [
  { soc_code: '15-1252.00', title: 'Software Developer', domain: 'Computer and Information Technology', description: 'Design, build, and maintain software applications and systems.', weights: { programming: 9.2, computers_and_electronics: 8.8, complex_problem_solving: 8.5, critical_thinking: 8.2, investigative: 8.0, deductive_reasoning: 8.0, mathematics: 7.5 } },
  { soc_code: '15-2051.00', title: 'Data Scientist', domain: 'Data and Analytics', description: 'Analyze complex datasets and build predictive ML models.', weights: { mathematics: 9.0, mathematical_reasoning: 9.0, programming: 8.5, investigative: 8.8, critical_thinking: 8.5, inductive_reasoning: 8.5, computers_and_electronics: 8.0 } },
  { soc_code: '15-1212.00', title: 'Information Security Analyst', domain: 'Computer and Information Technology', description: 'Protect networks, systems, and data from cyber threats.', weights: { computers_and_electronics: 9.0, problem_sensitivity: 8.5, critical_thinking: 8.5, deductive_reasoning: 8.2, investigative: 8.0, programming: 7.5 } },
  { soc_code: '11-2021.00', title: 'Product & Marketing Manager', domain: 'Management', description: 'Lead product strategy, market positioning, and cross-functional teams.', weights: { enterprising: 9.0, speaking: 8.5, decision_making: 8.5, business: 8.8, active_listening: 8.0, writing: 7.8 } },
  { soc_code: '27-1024.00', title: 'UX / Graphic Designer', domain: 'Arts, Design, Entertainment, Sports, and Media', description: 'Craft intuitive user experiences and visual communication.', weights: { artistic: 9.2, visualization: 9.0, active_listening: 7.5, communications: 8.0, critical_thinking: 7.2 } },
  { soc_code: '17-2141.00', title: 'Mechanical / Systems Engineer', domain: 'Engineering and Technology', description: 'Design, test, and optimize mechanical and technical systems.', weights: { engineering_and_technology: 9.2, realistic: 8.5, mathematics: 8.5, complex_problem_solving: 8.2, visualization: 8.0 } },
  { soc_code: '13-2051.00', title: 'Financial Analyst', domain: 'Business and Financial Operations', description: 'Evaluate investment opportunities, budgets, and financial risks.', weights: { business: 9.0, mathematical_reasoning: 8.5, conventional: 8.5, critical_thinking: 8.2, decision_making: 8.0 } },
  { soc_code: '29-1141.00', title: 'Healthcare & Clinical Specialist', domain: 'Healthcare Practitioners and Technical', description: 'Deliver evidence-based patient care and health diagnostics.', weights: { medicine_and_health: 9.2, social: 8.8, active_listening: 8.5, problem_sensitivity: 8.5, psychology: 7.8 } },
  { soc_code: '25-2031.00', title: 'Educator & Instructional Designer', domain: 'Education and Training', description: 'Develop curricula and mentor learners across technical and academic subjects.', weights: { education_and_training: 9.0, social: 8.8, speaking: 8.5, writing: 8.2, psychology: 8.0 } },
];

const CERTS = {
  'Computer and Information Technology': [{ name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', level: 'Intermediate', url: 'https://aws.amazon.com/certification/' }],
  'Data and Analytics': [{ name: 'Google Data Analytics Professional Certificate', issuer: 'Google', level: 'Beginner', url: 'https://grow.google/certificates/data-analytics/' }],
  'Management': [{ name: 'Google Project Management Certificate', issuer: 'Google', level: 'Beginner', url: 'https://grow.google/certificates/project-management/' }],
  'Engineering and Technology': [{ name: 'Autodesk Certified Professional', issuer: 'Autodesk', level: 'Intermediate', url: 'https://www.autodesk.com/certification' }],
  'Business and Financial Operations': [{ name: 'Financial Modeling & Valuation Analyst (FMVA)', issuer: 'CFI', level: 'Intermediate', url: 'https://corporatefinanceinstitute.com' }],
  'Arts, Design, Entertainment, Sports, and Media': [{ name: 'Google UX Design Professional Certificate', issuer: 'Google', level: 'Beginner', url: 'https://grow.google/certificates/ux-design/' }],
  'Healthcare Practitioners and Technical': [{ name: 'Certified Health Data Analyst (CHDA)', issuer: 'AHIMA', level: 'Intermediate', url: 'https://www.ahima.org' }],
};

const labelize = (k) => k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export function generateOfflineRecommendations(features = {}) {
  const entries = Object.entries(features);
  const topStrengths = [...entries]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k, v]) => `${v >= 8 ? 'Exceptional' : v >= 6.5 ? 'Strong' : 'Solid'} ${labelize(k)}`);

  const scored = CAREERS.map((c) => {
    const keys = Object.keys(c.weights);
    let dot = 0, normA = 0, normB = 0;
    for (const k of keys) {
      const a = Number(features[k] ?? 5.0);
      const b = c.weights[k];
      dot += a * b;
      normA += a * a;
      normB += b * b;
    }
    const sim = normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0.75;
    return {
      soc_code: c.soc_code,
      title: c.title,
      domain: c.domain,
      description: c.description,
      match_score: Math.round(sim * 1000) / 10,
    };
  }).sort((a, b) => b.match_score - a.match_score);

  const topDomains = [...new Set(scored.map((c) => c.domain))].slice(0, 3);
  return { top_domains: topDomains, careers: scored.slice(0, 5), strengths: topStrengths, offline: true };
}

export function analyzeOfflineSkillGap(career, features = {}) {
  const match = CAREERS.find((c) => c.soc_code === career?.soc_code || c.title.toLowerCase() === (career?.title || '').toLowerCase()) || CAREERS[0];
  const strengths = [], skill_gaps = [], moderate_competencies = [];
  let reqSum = 0, userSum = 0;

  for (const [k, req] of Object.entries(match.weights)) {
    const userVal = Number(features[k] ?? 5.0);
    reqSum += req;
    userSum += Math.min(userVal, req);
    const gap = Math.round((req - userVal) * 10) / 10;
    const item = { feature: labelize(k), user_score: Math.round(userVal * 10) / 10, required_score: req, gap };
    if (userVal >= req) strengths.push(item);
    else if (gap >= 1.5) skill_gaps.push(item);
    else moderate_competencies.push(item);
  }

  skill_gaps.sort((a, b) => b.gap - a.gap);
  strengths.sort((a, b) => b.user_score - a.user_score);
  const readiness = Math.round((userSum / Math.max(reqSum, 1)) * 1000) / 10;
  const certs = CERTS[match.domain] || [{ name: 'Google Career Certificates', issuer: 'Google', level: 'Beginner', url: 'https://grow.google/certificates/' }];

  return {
    soc_code: career?.soc_code || match.soc_code,
    career_title: career?.title || match.title,
    domain: career?.domain || match.domain,
    description: match.description,
    readiness_percentage: readiness,
    summary: `Offline readiness for ${career?.title || match.title}: ${readiness}%.`,
    strengths,
    skill_gaps,
    moderate_competencies,
    recommended_certifications: certs,
    action_advice: [
      skill_gaps[0] ? `Prioritize '${skill_gaps[0].feature}' (Gap: ${skill_gaps[0].gap}).` : 'Deepen hands-on projects in your strongest areas.',
      strengths[0] ? `Leverage your strength in '${strengths[0].feature}'.` : 'Build a portfolio of practical projects.',
    ],
  };
}

export function generateOfflineRoadmap(career, features = {}) {
  const title = career?.title || career?.career_title || 'Target Career';
  const domain = career?.domain || 'Technology & Professional';
  const gap = analyzeOfflineSkillGap({ ...career, title, domain }, features);
  const g1 = gap.skill_gaps[0]?.feature || 'Core Methodologies';
  const g2 = gap.skill_gaps[1]?.feature || 'Applied Tooling';

  return {
    roadmap_id: 'offline-' + Date.now(),
    career_title: title,
    soc_code: career?.soc_code || gap.soc_code,
    domain,
    duration_months: 6,
    target_role_level: 'Entry-to-Mid Level Professional',
    summary: `Offline 6-month learning roadmap structured across 4 phases for ${title}.`,
    strengths_leveraged: gap.strengths.slice(0, 3).map((s) => s.feature),
    gaps_addressed: gap.skill_gaps.slice(0, 3).map((g) => g.feature),
    steps: [
      { step_order: 1, month_timeline: 'Month 1 - 2', phase_name: 'Phase 1: Foundations & Core Concepts', title: `Master the Fundamentals of ${title}`, description: `Build core knowledge and workflow habits for ${title}.`, topics: [`Core fundamentals for ${title}`, `Introductory ${g1}`], skills: ['Core Foundations', 'Problem Solving'], projects: [`Build a baseline starter project for ${title}`], resources: [], is_completed: false },
      { step_order: 2, month_timeline: 'Month 3 - 4', phase_name: 'Phase 2: Applied Competencies & Skill Gap Closure', title: `Targeted Mastery: ${g1} & ${g2}`, description: 'Close primary skill gaps with hands-on exercises.', topics: [`Deep dive into ${g1}`, `Practical ${g2}`], skills: [g1, g2], projects: [`Build an end-to-end module applying ${g1}`], resources: [], is_completed: false },
      { step_order: 3, month_timeline: 'Month 5', phase_name: 'Phase 3: Advanced Systems & Integration', title: 'System Architecture & Industry Workflows', description: 'Design scalable, maintainable solutions.', topics: ['Architecture design & testing', 'Documentation & collaboration'], skills: ['System Architecture', 'Quality & Testing'], projects: ['Build a complete project with persistence and tests'], resources: [], is_completed: false },
      { step_order: 4, month_timeline: 'Month 6', phase_name: 'Phase 4: Capstone Portfolio & Career Launch', title: 'Capstone Project & Readiness', description: 'Deliver a showcase capstone and prepare for interviews.', topics: ['Final Capstone deployment', 'Portfolio & mock interviews'], skills: ['Portfolio Development', 'Technical Communication'], projects: [`Showcase Capstone for ${domain}`], resources: gap.recommended_certifications, is_completed: false },
    ],
  };
}
