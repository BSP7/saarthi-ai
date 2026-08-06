import secrets
import hashlib
from datetime import datetime, timedelta
import uuid
from config import get_settings
from repositories.session_repository import SessionRepository

settings = get_settings()

class SessionService:
    def __init__(self, session_repo: SessionRepository):
        self.session_repo = session_repo

    def create_user_session(self, user_id: uuid.UUID, device: str, browser: str, ip_address: str):
        return self.session_repo.create_session(user_id, device, browser, ip_address)
    
    def generate_refresh_token(self, user_id: uuid.UUID, session_id: uuid.UUID) -> str:
        # Generate secure random token
        raw_token = secrets.token_urlsafe(64)
        
        # Hash it for storage
        token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
        
        # Calculate expiry
        expires_at = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        
        # Store in DB
        self.session_repo.create_refresh_token(user_id, session_id, token_hash, expires_at)
        
        return raw_token

    def validate_and_rotate_refresh_token(self, raw_token: str) -> (uuid.UUID, str):
        # 1. Hash the incoming token
        token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
        
        # 2. Find in DB
        token_record = self.session_repo.get_refresh_token_by_hash(token_hash)
        if not token_record:
            return None, None
            
        if token_record.revoked or token_record.expires_at < datetime.utcnow() or not token_record.session.is_active:
            # If a revoked token is used again, someone might have stolen it!
            # Revoke all sessions for the user to be safe.
            self.session_repo.revoke_all_sessions_for_user(token_record.user_id)
            return None, None
            
        # 3. Revoke the old token (rotation)
        self.session_repo.revoke_refresh_token(token_record.id)
        
        # 4. Issue a new one for the same session
        new_token = self.generate_refresh_token(token_record.user_id, token_record.session_id)
        
        return token_record.user_id, new_token
        
    def logout(self, raw_token: str):
        token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
        token_record = self.session_repo.get_refresh_token_by_hash(token_hash)
        if token_record:
            self.session_repo.revoke_refresh_token(token_record.id)
