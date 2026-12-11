from sqlalchemy.orm import Session
from models.user import User, UserProfile
from typing import Optional
import uuid

class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email.strip().lower()).first()

    def get_user_by_id(self, user_id: uuid.UUID) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()

    def create_user(self, full_name: str, email: str, password_hash: str) -> User:
        user = User(full_name=full_name, email=email.strip().lower(), password_hash=password_hash)
        self.db.add(user)
        self.db.flush() # Flush to get the user.id before creating profile

        # Create an empty profile for the new user
        profile = UserProfile(user_id=user.id)
        self.db.add(profile)
        self.db.commit()
        self.db.refresh(user)
        
        return user
