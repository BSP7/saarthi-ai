from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict
import uuid
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfileResponse(BaseModel):
    preferred_language: str
    education_level: Optional[str]
    institution: Optional[str]
    semester: Optional[str]
    career_interest: Optional[str]
    skills: Optional[List[str]]
    strengths: Optional[List[str]]
    interests: Optional[List[str]]
    linkedin: Optional[str]
    github: Optional[str]
    avatar: Optional[str]
    bio: Optional[str]

    class Config:
        from_attributes = True

class UserResponse(UserBase):
    id: uuid.UUID
    created_at: datetime
    profile: Optional[UserProfileResponse] = None

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    preferred_language: Optional[str] = None
    education_level: Optional[str] = None
    institution: Optional[str] = None
    semester: Optional[str] = None
    career_interest: Optional[str] = None
    skills: Optional[List[str]] = None
    strengths: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    bio: Optional[str] = None
