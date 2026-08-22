from sqlalchemy import Column, ForeignKey, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from db.base_class import Base

class ProgressTracking(Base):
    __tablename__ = "progress_tracking"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    roadmap_id = Column(UUID(as_uuid=True), ForeignKey("roadmaps.id"), nullable=False, index=True)
    roadmap_step_id = Column(UUID(as_uuid=True), ForeignKey("roadmap_steps.id"), nullable=False, index=True)
    completion_status = Column(Boolean, default=False, nullable=False)
    completed_at = Column(DateTime, nullable=True)
