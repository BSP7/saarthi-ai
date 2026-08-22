# Import all the models, so that Base has them before being
# imported by Alembic
from db.base_class import Base
from models.user import User, UserProfile, UserSkill, UserSession, RefreshToken, AuditLog
from models.career import CareerCategory, Career, Skill, CareerSkill
from models.assessment import AssessmentQuestion, AssessmentOption, Assessment, AssessmentResponse
from models.recommendation import CareerRecommendation
from models.roadmap import Roadmap, RoadmapStep
from models.skill_gap import SkillGapAnalysis
from models.saved_career import SavedCareer
from models.progress import ProgressTracking

