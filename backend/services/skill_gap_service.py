import os
import pandas as pd
import numpy as np
from typing import Dict, Any, List

_dataset = None
_feature_names = None

DOMAIN_CERTIFICATIONS = {
    "Computer and Information Technology": [
        {"name": "AWS Certified Solutions Architect", "issuer": "Amazon Web Services", "level": "Intermediate", "url": "https://aws.amazon.com/certification/"},
        {"name": "CompTIA Security+ / Network+", "issuer": "CompTIA", "level": "Beginner/Intermediate", "url": "https://www.comptia.org/certifications"},
        {"name": "Meta Front-End / Back-End Developer", "issuer": "Meta / Coursera", "level": "Beginner", "url": "https://www.coursera.org/professional-certificates/meta-front-end-developer"},
        {"name": "Google Professional Cloud Architect", "issuer": "Google Cloud", "level": "Advanced", "url": "https://cloud.google.com/learn/certification"}
    ],
    "Data and Analytics": [
        {"name": "Google Data Analytics Professional Certificate", "issuer": "Google", "level": "Beginner", "url": "https://grow.google/certificates/data-analytics/"},
        {"name": "IBM Data Science Professional Certificate", "issuer": "IBM", "level": "Intermediate", "url": "https://www.coursera.org/professional-certificates/ibm-data-science"},
        {"name": "TensorFlow Developer Certificate", "issuer": "TensorFlow", "level": "Intermediate", "url": "https://www.tensorflow.org/certificate"}
    ],
    "Management": [
        {"name": "Project Management Professional (PMP)", "issuer": "PMI", "level": "Advanced", "url": "https://www.pmi.org/certifications/project-management-pmp"},
        {"name": "Certified ScrumMaster (CSM)", "issuer": "Scrum Alliance", "level": "Beginner", "url": "https://www.scrumalliance.org"},
        {"name": "Google Project Management Certificate", "issuer": "Google", "level": "Beginner", "url": "https://grow.google/certificates/project-management/"}
    ],
    "Engineering and Technology": [
        {"name": "Certified Information Systems Security Professional (CISSP)", "issuer": "(ISC)²", "level": "Advanced", "url": "https://www.isc2.org/Certifications/CISSP"},
        {"name": "Autodesk Certified Professional", "issuer": "Autodesk", "level": "Intermediate", "url": "https://www.autodesk.com/certification"},
        {"name": "Certified SolidWorks Professional (CSWP)", "issuer": "Dassault Systèmes", "level": "Intermediate", "url": "https://www.solidworks.com/certifications"}
    ],
    "Business and Financial Operations": [
        {"name": "Chartered Financial Analyst (CFA) Level 1", "issuer": "CFA Institute", "level": "Advanced", "url": "https://www.cfainstitute.org"},
        {"name": "Certified Public Accountant (CPA)", "issuer": "AICPA", "level": "Advanced", "url": "https://www.aicpa.org"},
        {"name": "Financial Modeling & Valuation Analyst (FMVA)", "issuer": "CFI", "level": "Intermediate", "url": "https://corporatefinanceinstitute.com"}
    ],
    "Arts, Design, Entertainment, Sports, and Media": [
        {"name": "Google UX Design Professional Certificate", "issuer": "Google", "level": "Beginner", "url": "https://grow.google/certificates/ux-design/"},
        {"name": "Adobe Certified Professional (Photoshop / Illustrator)", "issuer": "Adobe", "level": "Intermediate", "url": "https://certifiedprofessional.adobe.com"},
        {"name": "Interaction Design Foundation (IxDF) Specialist", "issuer": "IxDF", "level": "Intermediate", "url": "https://www.interaction-design.org"}
    ],
    "Healthcare Practitioners and Technical": [
        {"name": "Certified Health Data Analyst (CHDA)", "issuer": "AHIMA", "level": "Intermediate", "url": "https://www.ahima.org"},
        {"name": "Basic Life Support (BLS) & CPR", "issuer": "AHA / Red Cross", "level": "Beginner", "url": "https://cpr.heart.org"}
    ]
}

DEFAULT_CERTS = [
    {"name": "Google Career Certificates Professional", "issuer": "Google", "level": "Beginner", "url": "https://grow.google/certificates/"},
    {"name": "LinkedIn Learning Essential Skills Path", "issuer": "LinkedIn", "level": "Beginner", "url": "https://www.linkedin.com/learning/"}
]

def load_dataset():
    global _dataset, _feature_names
    if _dataset is None:
        base_dir = os.path.dirname(os.path.dirname(__file__))
        data_path = os.path.join(base_dir, "ai", "careers_dataset_v2.csv")
        if os.path.exists(data_path):
            df = pd.read_csv(data_path)
            _dataset = df.drop_duplicates(subset=['soc_code']).reset_index(drop=True)
            
            import joblib
            feat_path = os.path.join(base_dir, "ml_models", "feature_names_v2.pkl")
            if os.path.exists(feat_path):
                _feature_names = joblib.load(feat_path)
            else:
                # Fallback to feature columns
                _feature_names = [c for c in df.columns if c not in ['soc_code', 'occupation_title', 'target_domain', 'description']]

def to_snake_case(s: str) -> str:
    return s.lower().replace(' ', '_')

class SkillGapService:
    def __init__(self):
        load_dataset()

    def analyze_skill_gap(self, user_features: Dict[str, float], soc_code: str = None, career_title: str = None) -> Dict[str, Any]:
        if _dataset is None:
            return {"error": "Career dataset is not loaded."}

        # Find target career
        row = None
        if soc_code:
            matches = _dataset[_dataset['soc_code'] == soc_code]
            if not matches.empty:
                row = matches.iloc[0]
        if row is None and career_title:
            matches = _dataset[_dataset['occupation_title'].str.lower() == career_title.lower()]
            if not matches.empty:
                row = matches.iloc[0]
            else:
                # Substring match
                matches = _dataset[_dataset['occupation_title'].str.contains(career_title, case=False, na=False)]
                if not matches.empty:
                    row = matches.iloc[0]

        if row is None:
            return {"error": f"Career with SOC code '{soc_code}' or Title '{career_title}' was not found."}

        target_soc = row['soc_code']
        target_title = row['occupation_title']
        domain = row['target_domain']
        description = row.get('description', '')

        strengths = []
        gaps = []
        competencies = []

        total_req_score = 0.0
        total_user_score = 0.0

        for feat in _feature_names:
            req_val = float(row.get(feat, 5.0))
            user_val = float(user_features.get(to_snake_case(feat), user_features.get(feat, 5.0)))

            total_req_score += req_val
            total_user_score += min(user_val, req_val)

            delta = round(req_val - user_val, 1)

            feature_info = {
                "feature": feat,
                "user_score": round(user_val, 1),
                "required_score": round(req_val, 1),
                "gap": delta
            }

            if user_val >= req_val:
                strengths.append(feature_info)
            elif delta >= 1.5:
                gaps.append(feature_info)
            else:
                competencies.append(feature_info)

        # Sort gaps descending by gap magnitude
        gaps = sorted(gaps, key=lambda x: x['gap'], reverse=True)
        # Sort strengths descending by user score
        strengths = sorted(strengths, key=lambda x: x['user_score'], reverse=True)

        readiness_percentage = round((total_user_score / max(total_req_score, 1.0)) * 100, 1)

        certs = DOMAIN_CERTIFICATIONS.get(domain, DEFAULT_CERTS)

        return {
            "soc_code": target_soc,
            "career_title": target_title,
            "domain": domain,
            "description": description,
            "readiness_percentage": readiness_percentage,
            "summary": f"Your current readiness for {target_title} is {readiness_percentage}%. You have {len(strengths)} key matching strengths and {len(gaps)} primary skill development areas.",
            "strengths": strengths[:6],
            "skill_gaps": gaps[:6],
            "moderate_competencies": competencies[:6],
            "recommended_certifications": certs,
            "action_advice": [
                f"Prioritize building competency in '{gaps[0]['feature']}' (Gap: {gaps[0]['gap']})" if gaps else "Continue deepening hands-on projects in your strongest areas.",
                f"Leverage your exceptional strength in '{strengths[0]['feature']}' as your core differentiator." if strengths else "Build a solid portfolio of capstone projects.",
                f"Target an entry/intermediate certification like '{certs[0]['name']}' to validate your skills."
            ]
        }
