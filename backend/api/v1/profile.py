from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from api.dependencies import get_current_user, get_db
from models.user import User
from schemas.user import UserResponse, ProfileUpdate

router = APIRouter()

@router.get("/me", response_model=UserResponse, summary="Get current user profile")
def get_profile(current_user: User = Depends(get_current_user)):
    """
    Get the currently logged-in user and their profile data.
    """
    return current_user

@router.put("/me", response_model=UserResponse, summary="Update current user profile")
def update_profile(
    profile_in: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update the extended profile information of the current user.
    """
    update_data = profile_in.model_dump(exclude_unset=True)
    
    if current_user.profile:
        for field, value in update_data.items():
            setattr(current_user.profile, field, value)
            
    db.commit()
    db.refresh(current_user)
    return current_user
