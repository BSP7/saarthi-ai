import os
import uuid
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from models.roadmap import Roadmap, RoadmapStep
from services.skill_gap_service import SkillGapService

class RoadmapService:
    def __init__(self, db: Session = None):
        self.db = db
        self.skill_gap_service = SkillGapService()

    def generate_roadmap(self, career_title: str, soc_code: str = None, domain: str = None, user_features: Dict[str, float] = None, duration_months: int = 6) -> Dict[str, Any]:
        # 1. Analyze skill gaps if features are provided
        gap_data = {}
        top_gaps = []
        top_strengths = []
        if user_features:
            gap_analysis = self.skill_gap_service.analyze_skill_gap(user_features, soc_code=soc_code, career_title=career_title)
            if "error" not in gap_analysis:
                gap_data = gap_analysis
                top_gaps = [g['feature'] for g in gap_analysis.get('skill_gaps', [])[:3]]
                top_strengths = [s['feature'] for s in gap_analysis.get('strengths', [])[:3]]
                if not domain and gap_analysis.get('domain'):
                    domain = gap_analysis['domain']

        domain = domain or "Technology & Professional"

        # 2. Build tailored roadmap phases
        steps = []
        
        # Phase 1: Months 1-2
        phase_1_topics = [
            f"Core fundamentals and industry landscape for {career_title}",
            "Foundational tools, environment setup, and CLI workflows",
            "Key problem-solving methodologies and best practices"
        ]
        if top_gaps:
            phase_1_topics.append(f"Introductory principles of {top_gaps[0]}")

        steps.append({
            "step_order": 1,
            "month_timeline": "Month 1 - 2",
            "phase_name": "Phase 1: Foundations & Core Concepts",
            "title": f"Master the Fundamentals of {career_title}",
            "description": f"Build an unshakeable foundation in the essential knowledge areas, terminology, and core workflow tools required for {career_title}.",
            "topics": phase_1_topics,
            "skills": [top_strengths[0] if top_strengths else "Problem Solving", "Core Foundations", "Basic Tooling"],
            "projects": [
                f"Project 1: Setup a full development/working environment and build a hello-world baseline workflow for {career_title}.",
                "Project 2: Complete 10 domain-specific problem-solving exercises."
            ],
            "resources": [
                {"name": "Official Documentation & FreeCodeCamp / MDN", "type": "Documentation", "url": "https://freecodecamp.org"},
                {"name": "Harvard CS50 / MIT OpenCourseWare Foundation", "type": "Course", "url": "https://ocw.mit.edu"}
            ],
            "is_completed": False
        })

        # Phase 2: Months 3-4
        gap_focus_1 = top_gaps[0] if len(top_gaps) > 0 else "Advanced Methodologies"
        gap_focus_2 = top_gaps[1] if len(top_gaps) > 1 else "Domain-Specific Tooling"

        steps.append({
            "step_order": 2,
            "month_timeline": "Month 3 - 4",
            "phase_name": "Phase 2: Applied Competencies & Skill Gap Closure",
            "title": f"Targeted Skill Mastery: {gap_focus_1} & {gap_focus_2}",
            "description": f"Target your primary skill development areas with intensive hands-on exercises and practical implementations.",
            "topics": [
                f"Deep dive into {gap_focus_1} with industry-standard patterns",
                f"Practical implementation of {gap_focus_2}",
                "Integration testing, error handling, and performance optimization",
                "Data structures, algorithms, or domain frameworks"
            ],
            "skills": [gap_focus_1, gap_focus_2, "Applied Problem Solving"],
            "projects": [
                f"Intermediate Project: Build a functional end-to-end module implementing {gap_focus_1}.",
                "Refactor codebase for clean code, testing, and continuous integration."
            ],
            "resources": [
                {"name": "Coursera / edX Guided Specializations", "type": "Specialization", "url": "https://coursera.org"},
                {"name": "GitHub Open Source Sample Repositories", "type": "Code Samples", "url": "https://github.com"}
            ],
            "is_completed": False
        })

        # Phase 3: Month 5
        steps.append({
            "step_order": 3,
            "month_timeline": "Month 5",
            "phase_name": "Phase 3: Advanced Systems & Real-World Integration",
            "title": f"System Architecture & Industry Workflows",
            "description": f"Learn how professional {career_title} practitioners design scalable architectures, handle security/compliance, and collaborate in agile teams.",
            "topics": [
                "Advanced architecture design, scalability, and cloud integration",
                "Industry standards, security best practices, and automated pipelines",
                "Collaborative workflows, code reviews, and technical documentation"
            ],
            "skills": ["System Architecture", "Cloud / DevOps Integration", "Security & Compliance"],
            "projects": [
                f"Complex System Challenge: Build a production-ready application integrating external APIs, database persistence, and automated CI/CD pipelines."
            ],
            "resources": [
                {"name": "System Design Primer & Tech Architecture Guides", "type": "Guide", "url": "https://github.com/donnemartin/system-design-primer"},
                {"name": "AWS / GCP Free Tier Hands-on Labs", "type": "Cloud Lab", "url": "https://aws.amazon.com/free/"}
            ],
            "is_completed": False
        })

        # Phase 4: Month 6
        certs = gap_data.get('recommended_certifications', [])
        cert_name = certs[0]['name'] if certs else f"{domain} Professional Certification"

        steps.append({
            "step_order": 4,
            "month_timeline": "Month 6",
            "phase_name": "Phase 4: Capstone Portfolio, Certification & Career Launch",
            "title": f"Capstone Project & Industry Readiness",
            "description": f"Synthesize all learned competencies into a showcase capstone project, prepare for {cert_name}, and practice technical interviews.",
            "topics": [
                f"Final Capstone Project deployment and documentation",
                f"Targeting industry certification: {cert_name}",
                "Resume tuning, GitHub portfolio showcase, and technical mock interviews",
                "Networking and job application strategies"
            ],
            "skills": ["Portfolio Development", "Technical Communication", cert_name],
            "projects": [
                f"Showcase Capstone: A complete, fully deployed, documented real-world project addressing a genuine industry problem in {domain}."
            ],
            "resources": [
                {"name": cert_name, "type": "Certification Target", "url": certs[0]['url'] if certs else "https://grow.google/certificates/"},
                {"name": "LeetCode / InterviewBit / Case Study Mock Prep", "type": "Interview Prep", "url": "https://leetcode.com"}
            ],
            "is_completed": False
        })

        return {
            "roadmap_id": str(uuid.uuid4()),
            "career_title": career_title,
            "soc_code": soc_code,
            "domain": domain,
            "duration_months": duration_months,
            "target_role_level": "Entry-to-Mid Level Professional",
            "summary": f"A comprehensive {duration_months}-month learning roadmap structured across 4 progressive phases to prepare you thoroughly for a role as a {career_title}.",
            "strengths_leveraged": top_strengths,
            "gaps_addressed": top_gaps,
            "steps": steps
        }

    def save_roadmap_to_db(self, user_id: uuid.UUID, roadmap_data: Dict[str, Any]) -> Roadmap:
        if not self.db:
            raise ValueError("Database session is required to save a roadmap.")

        roadmap = Roadmap(
            user_id=user_id,
            career_title=roadmap_data.get("career_title"),
            soc_code=roadmap_data.get("soc_code"),
            domain=roadmap_data.get("domain"),
            duration_months=roadmap_data.get("duration_months", 6),
            target_role_level=roadmap_data.get("target_role_level", "Entry-to-Mid Level"),
            summary=roadmap_data.get("summary")
        )
        self.db.add(roadmap)
        self.db.flush()

        for step in roadmap_data.get("steps", []):
            db_step = RoadmapStep(
                roadmap_id=roadmap.id,
                step_order=step.get("step_order"),
                month_timeline=step.get("month_timeline"),
                phase_name=step.get("phase_name"),
                title=step.get("title"),
                description=step.get("description"),
                topics=step.get("topics"),
                skills=step.get("skills"),
                projects=step.get("projects"),
                resources=step.get("resources"),
                is_completed=step.get("is_completed", False)
            )
            self.db.add(db_step)

        self.db.commit()
        self.db.refresh(roadmap)
        return roadmap

    def get_user_roadmaps(self, user_id: uuid.UUID) -> List[Roadmap]:
        return self.db.query(Roadmap).filter(Roadmap.user_id == user_id).order_by(Roadmap.created_at.desc()).all()

    def toggle_step_completion(self, step_id: uuid.UUID, user_id: uuid.UUID = None) -> RoadmapStep:
        query = self.db.query(RoadmapStep).join(Roadmap).filter(RoadmapStep.id == step_id)
        if user_id is not None:
            query = query.filter(Roadmap.user_id == user_id)
        step = query.first()
        if not step:
            return None
        step.is_completed = not step.is_completed
        self.db.commit()
        self.db.refresh(step)
        return step
