from sqlalchemy.orm import Session
from models.user import UserSession, RefreshToken
from typing import Optional, List
import uuid
from datetime import datetime

class SessionRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_session(self, user_id: uuid.UUID, device: str, browser: str, ip_address: str) -> UserSession:
        session = UserSession(
            user_id=user_id,
            device=device,
            browser=browser,
            ip_address=ip_address
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_session_by_id(self, session_id: uuid.UUID) -> Optional[UserSession]:
        return self.db.query(UserSession).filter(UserSession.id == session_id).first()

    def create_refresh_token(self, user_id: uuid.UUID, session_id: uuid.UUID, token_hash: str, expires_at: datetime) -> RefreshToken:
        token = RefreshToken(
            user_id=user_id,
            session_id=session_id,
            token_hash=token_hash,
            expires_at=expires_at
        )
        self.db.add(token)
        self.db.commit()
        self.db.refresh(token)
        return token

    def get_refresh_token_by_hash(self, token_hash: str) -> Optional[RefreshToken]:
        return self.db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()

    def revoke_refresh_token(self, token_id: uuid.UUID):
        token = self.db.query(RefreshToken).filter(RefreshToken.id == token_id).first()
        if token:
            token.revoked = True
            # Also deactivate the session
            if token.session:
                token.session.is_active = False
            self.db.commit()

    def revoke_all_sessions_for_user(self, user_id: uuid.UUID):
        # Marks all tokens revoked and sessions inactive
        self.db.query(RefreshToken).filter(RefreshToken.user_id == user_id).update({"revoked": True})
        self.db.query(UserSession).filter(UserSession.user_id == user_id).update({"is_active": False})
        self.db.commit()
