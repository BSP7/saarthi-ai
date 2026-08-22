from sqlalchemy import Column, String, Text, ForeignKey, DECIMAL, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from db.base_class import Base

class SavedCareer(Base):
    __tablename__ = "saved_careers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    soc_code = Column(String(50), nullable=True)
    career_title = Column(String(255), nullable=False)
    domain = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    match_score = Column(DECIMAL(5, 2), nullable=True)
    saved_at = Column(DateTime, default=datetime.utcnow, nullable=False)
