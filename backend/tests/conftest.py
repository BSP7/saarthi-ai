import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient
import uuid

from db.base import Base
from api.dependencies import get_db
from main import app
from models.user import User, UserProfile
from services.password_service import PasswordService

# Use in-memory SQLite with StaticPool for thread-safe test isolation
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db_session():
    """Creates a fresh database schema for each test."""
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    """FastAPI TestClient with overridden database dependency."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture(scope="function")
def test_user(db_session):
    """Creates a sample test user in the database."""
    user = User(
        id=uuid.uuid4(),
        full_name="Test Student",
        email="student@saarthi.ai",
        password_hash=PasswordService.get_password_hash("Password123!")
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    profile = UserProfile(
        id=uuid.uuid4(),
        user_id=user.id,
        education_level="Bachelors",
        career_interest="Software Engineer",
        preferred_language="English",
        strengths=["Programming", "Problem Solving"]
    )
    db_session.add(profile)
    db_session.commit()
    db_session.refresh(user)
    return user
