from sqlalchemy import Column, String, Text, ForeignKey, Integer, DateTime, JSON, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from db.base_class import Base

class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    career_title = Column(String(255), nullable=False)
    soc_code = Column(String(50), nullable=True)
    domain = Column(String(100), nullable=True)
    duration_months = Column(Integer, default=6)
    target_role_level = Column(String(50), default="Entry-to-Mid Level")
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    steps = relationship("RoadmapStep", back_populates="roadmap", cascade="all, delete-orphan", order_by="RoadmapStep.step_order")

class RoadmapStep(Base):
    __tablename__ = "roadmap_steps"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    roadmap_id = Column(UUID(as_uuid=True), ForeignKey("roadmaps.id"), nullable=False, index=True)
    step_order = Column(Integer, nullable=False)
    month_timeline = Column(String(50), nullable=False)
    phase_name = Column(String(100), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    topics = Column(JSON, nullable=True) # List of key topics
    skills = Column(JSON, nullable=True) # List of target skills
    projects = Column(JSON, nullable=True) # List of suggested hands-on projects
    resources = Column(JSON, nullable=True) # List of curated links / certifications
    is_completed = Column(Boolean, default=False, nullable=False)

    roadmap = relationship("Roadmap", back_populates="steps")
