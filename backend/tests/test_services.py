import pytest
import uuid
from datetime import datetime, timedelta

from services.password_service import PasswordService
from services.token_service import TokenService
from services.session_service import SessionService
from services.authentication_service import AuthenticationService
from repositories.session_repository import SessionRepository
from core.exceptions import ValidationError, AuthenticationError

def test_password_service_hashing_and_verification():
    plain = "SecureP@ssw0rd!"
    hashed = PasswordService.get_password_hash(plain)
    
    assert hashed != plain
    assert PasswordService.verify_password(plain, hashed) is True
    assert PasswordService.verify_password("WrongPassword1!", hashed) is False

def test_password_service_invalid_passwords():
    with pytest.raises(ValidationError):
        PasswordService.get_password_hash("short1A")
    with pytest.raises(ValidationError):
        PasswordService.get_password_hash("nouppercase123")
    with pytest.raises(ValidationError):
        PasswordService.get_password_hash("NOLOWERCASE123")
    with pytest.raises(ValidationError):
        PasswordService.get_password_hash("NoNumbersInPass")

def test_token_service_lifecycle():
    user_id = str(uuid.uuid4())
    token = TokenService.create_access_token(data={"sub": user_id})
    assert isinstance(token, str)

    payload = TokenService.decode_access_token(token)
    assert payload["sub"] == user_id
    assert "exp" in payload

def test_token_service_expired_token():
    user_id = str(uuid.uuid4())
    expired_delta = timedelta(seconds=-10)
    token = TokenService.create_access_token(data={"sub": user_id}, expires_delta=expired_delta)
    
    with pytest.raises(AuthenticationError, match="expired"):
        TokenService.decode_access_token(token)

def test_token_service_invalid_token():
    with pytest.raises(AuthenticationError):
        TokenService.decode_access_token("invalid.jwt.token")

def test_session_service_lifecycle(db_session, test_user):
    session_repo = SessionRepository(db_session)
    session_service = SessionService(session_repo)

    # 1. Create user session
    session = session_service.create_user_session(
        user_id=test_user.id,
        device="Desktop",
        browser="Chrome",
        ip_address="127.0.0.1"
    )
    assert session.id is not None
    assert session.is_active is True

    # 2. Generate Refresh Token
    raw_token = session_service.generate_refresh_token(test_user.id, session.id)
    assert isinstance(raw_token, str)
    assert len(raw_token) > 20

    # 3. Validate & Rotate Refresh Token
    user_id, new_token = session_service.validate_and_rotate_refresh_token(raw_token)
    assert user_id == test_user.id
    assert new_token != raw_token

    # 4. Old token should now be rejected upon reuse
    bad_user_id, bad_token = session_service.validate_and_rotate_refresh_token(raw_token)
    assert bad_user_id is None
    assert bad_token is None

    # 5. Logout
    session_service.logout(new_token)
    logged_out_id, _ = session_service.validate_and_rotate_refresh_token(new_token)
    assert logged_out_id is None

def test_authentication_service_register_and_login(db_session):
    auth_service = AuthenticationService(db_session)

    # 1. Register User
    user = auth_service.register(
        full_name="Jane Doe",
        email="janedoe@saarthi.ai",
        password="ValidPassword123!",
        ip_address="127.0.0.1",
        device="Mobile"
    )
    assert user.id is not None
    assert user.email == "janedoe@saarthi.ai"
    assert user.full_name == "Jane Doe"

    # 2. Duplicate Registration Rejection
    with pytest.raises(AuthenticationError, match="already registered"):
        auth_service.register(
            full_name="Jane Duplicate",
            email="janedoe@saarthi.ai",
            password="ValidPassword123!"
        )

    # 3. Successful Login
    access_token, refresh_token = auth_service.authenticate(
        email="janedoe@saarthi.ai",
        password="ValidPassword123!",
        ip_address="127.0.0.1"
    )
    assert access_token is not None
    assert refresh_token is not None

    # 4. Failed Login (Wrong Password)
    with pytest.raises(AuthenticationError, match="Invalid email or password"):
        auth_service.authenticate(
            email="janedoe@saarthi.ai",
            password="WrongPassword123!"
        )

    # 5. Failed Login (Non-existent Email)
    with pytest.raises(AuthenticationError, match="Invalid email or password"):
        auth_service.authenticate(
            email="nonexistent@saarthi.ai",
            password="ValidPassword123!"
        )
