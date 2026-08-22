from sqlalchemy import Column, String, Text, ForeignKey, DECIMAL, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from db.base_class import Base

class SkillGapAnalysis(Base):
    __tablename__ = "skill_gap_analysis"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    soc_code = Column(String(50), nullable=True)
    career_title = Column(String(255), nullable=False)
    domain = Column(String(100), nullable=True)
    match_score = Column(DECIMAL(5, 2), nullable=False)
    
    strengths = Column(JSON, nullable=True) # List of strengths
    missing_skills = Column(JSON, nullable=True) # List of gaps with delta and importance
    moderate_skills = Column(JSON, nullable=True) # List of moderate skills
    recommended_certifications = Column(JSON, nullable=True) # Recommended certs
    action_plan = Column(Text, nullable=True)
    generated_at = Column(DateTime, default=datetime.utcnow, nullable=False)
