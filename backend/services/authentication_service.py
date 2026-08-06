from sqlalchemy.orm import Session
from services.password_service import PasswordService
from services.token_service import TokenService
from services.session_service import SessionService
from repositories.user_repository import UserRepository
from repositories.session_repository import SessionRepository
from repositories.audit_repository import AuditRepository
from core.exceptions import AuthenticationError, UserNotFoundError
from validators.email_validator import EmailValidator

class AuthenticationService:
    def __init__(self, db: Session):
        self.user_repo = UserRepository(db)
        self.session_repo = SessionRepository(db)
        self.audit_repo = AuditRepository(db)
        self.session_service = SessionService(self.session_repo)
        self.db = db

    def register(self, full_name: str, email: str, password: str, ip_address: str = None, device: str = None):
        # 1. Validate
        EmailValidator.validate(email)
        
        if self.user_repo.get_user_by_email(email):
            self.audit_repo.log_event("registration", "failed", ip_address=ip_address, device=device)
            raise AuthenticationError("Email already registered")

        # 2. Hash Password (validation happens inside get_password_hash)
        password_hash = PasswordService.get_password_hash(password)
        
        # 3. Create User
        user = self.user_repo.create_user(full_name, email, password_hash)
        
        # 4. Audit
        self.audit_repo.log_event("registration", "success", user_id=user.id, ip_address=ip_address, device=device)
        return user

    def authenticate(self, email: str, password: str, ip_address: str = None, device: str = None, browser: str = None):
        user = self.user_repo.get_user_by_email(email)
        
        if not user or not PasswordService.verify_password(password, user.password_hash):
            if user:
                self.audit_repo.log_event("failed_login", "failed", user_id=user.id, ip_address=ip_address, device=device)
            raise AuthenticationError("Invalid email or password")
            
        # Create persistent session
        session = self.session_service.create_user_session(user.id, device, browser, ip_address)
        
        # Generate Access Token
        access_token = TokenService.create_access_token(data={"sub": str(user.id)})
        
        # Generate Refresh Token
        refresh_token = self.session_service.generate_refresh_token(user.id, session.id)

        # Audit
        self.audit_repo.log_event("login", "success", user_id=user.id, ip_address=ip_address, device=device)
        
        return access_token, refresh_token
