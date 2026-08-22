from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
import uuid
from datetime import datetime

from api.dependencies import get_db, get_current_user
from models.user import User
from models.saved_career import SavedCareer
from models.roadmap import Roadmap
from models.assessment import Assessment
from services.roadmap_service import RoadmapService

router = APIRouter()

class SaveCareerRequest(BaseModel):
    soc_code: Optional[str] = None
    career_title: str
    domain: Optional[str] = None
    description: Optional[str] = None
    match_score: Optional[float] = None

@router.get("/summary", summary="Get comprehensive student dashboard summary")
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. User Profile Details
    profile_data = {
        "id": str(current_user.id),
        "full_name": current_user.full_name,
        "email": current_user.email,
        "education_level": current_user.profile.education_level if current_user.profile else None,
        "preferred_language": current_user.profile.preferred_language if current_user.profile else "English",
        "career_interest": current_user.profile.career_interest if current_user.profile else None,
        "strengths": current_user.profile.strengths if current_user.profile else []
    }

    # 2. Saved Careers
    saved_careers = db.query(SavedCareer).filter(SavedCareer.user_id == current_user.id).order_by(SavedCareer.saved_at.desc()).all()
    saved_careers_list = [
        {
            "id": str(sc.id),
            "soc_code": sc.soc_code,
            "career_title": sc.career_title,
            "domain": sc.domain,
            "description": sc.description,
            "match_score": float(sc.match_score) if sc.match_score is not None else None,
            "saved_at": sc.saved_at.isoformat()
        }
        for sc in saved_careers
    ]

    # 3. User Roadmaps
    roadmap_service = RoadmapService(db)
    roadmaps = roadmap_service.get_user_roadmaps(current_user.id)
    roadmaps_list = []
    total_progress = 0.0

    for rm in roadmaps:
        completed_steps = sum(1 for s in rm.steps if s.is_completed)
        total_steps = len(rm.steps)
        progress = round((completed_steps / max(total_steps, 1)) * 100, 1)
        total_progress += progress

        roadmaps_list.append({
            "id": str(rm.id),
            "career_title": rm.career_title,
            "soc_code": rm.soc_code,
            "domain": rm.domain,
            "duration_months": rm.duration_months,
            "progress_percentage": progress,
            "completed_steps": completed_steps,
            "total_steps": total_steps,
            "created_at": rm.created_at.isoformat()
        })

    avg_roadmap_progress = round(total_progress / max(len(roadmaps), 1), 1) if roadmaps else 0.0

    # 4. Assessments History
    assessments = db.query(Assessment).filter(Assessment.user_id == current_user.id).order_by(Assessment.completed_at.desc()).all()
    assessments_list = [
        {
            "id": str(a.id),
            "completed_at": a.completed_at.isoformat(),
            "total_score": a.total_score
        }
        for a in assessments
    ]

    return {
        "status": "success",
        "data": {
            "profile": profile_data,
            "stats": {
                "saved_careers_count": len(saved_careers),
                "active_roadmaps_count": len(roadmaps),
                "average_roadmap_progress": avg_roadmap_progress,
                "assessments_completed": len(assessments)
            },
            "saved_careers": saved_careers_list,
            "roadmaps": roadmaps_list,
            "assessments": assessments_list
        }
    }

@router.get("/saved-careers", summary="List saved careers")
def get_saved_careers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved_careers = db.query(SavedCareer).filter(SavedCareer.user_id == current_user.id).order_by(SavedCareer.saved_at.desc()).all()
    return {
        "status": "success",
        "data": [
            {
                "id": str(sc.id),
                "soc_code": sc.soc_code,
                "career_title": sc.career_title,
                "domain": sc.domain,
                "description": sc.description,
                "match_score": float(sc.match_score) if sc.match_score is not None else None,
                "saved_at": sc.saved_at.isoformat()
            }
            for sc in saved_careers
        ]
    }

@router.post("/saved-careers", summary="Save/Bookmark a career")
def save_career(
    data: SaveCareerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if already saved
    existing = db.query(SavedCareer).filter(
        SavedCareer.user_id == current_user.id,
        SavedCareer.career_title == data.career_title
    ).first()

    if existing:
        return {"status": "success", "message": "Career already saved", "id": str(existing.id)}

    saved = SavedCareer(
        user_id=current_user.id,
        soc_code=data.soc_code,
        career_title=data.career_title,
        domain=data.domain,
        description=data.description,
        match_score=data.match_score
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)

    return {"status": "success", "message": "Career saved successfully", "id": str(saved.id)}

@router.delete("/saved-careers/{career_id}", summary="Remove a saved career")
def remove_saved_career(
    career_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        c_uuid = uuid.UUID(career_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid career ID format")

    item = db.query(SavedCareer).filter(
        SavedCareer.id == c_uuid,
        SavedCareer.user_id == current_user.id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Saved career not found")

    db.delete(item)
    db.commit()
    return {"status": "success", "message": "Saved career removed"}
