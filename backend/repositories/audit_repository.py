from sqlalchemy.orm import Session
from models.user import AuditLog
import uuid
from typing import Optional

class AuditRepository:
    def __init__(self, db: Session):
        self.db = db

    def log_event(self, action: str, status: str, user_id: Optional[uuid.UUID] = None, ip_address: Optional[str] = None, device: Optional[str] = None):
        log = AuditLog(
            user_id=user_id,
            action=action,
            status=status,
            ip_address=ip_address,
            device=device
        )
        self.db.add(log)
        self.db.commit()
