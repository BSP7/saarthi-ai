from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Dict, Optional, Any, List
from sqlalchemy.orm import Session
import uuid
from api.dependencies import get_db, get_current_user
from models.user import User
from services.roadmap_service import RoadmapService

router = APIRouter()

class RoadmapGenerateRequest(BaseModel):
    career_title: str
    soc_code: Optional[str] = None
    domain: Optional[str] = None
    features: Optional[Dict[str, float]] = None
    duration_months: Optional[int] = 6

class RoadmapSaveRequest(BaseModel):
    roadmap: Dict[str, Any]

@router.post("/generate", summary="Generate a personalized career roadmap")
def generate_roadmap(
    data: RoadmapGenerateRequest,
    db: Session = Depends(get_db)
):
    """
    Generates a personalized, 4-phase, month-by-month learning roadmap.
    """
    service = RoadmapService(db)
    roadmap = service.generate_roadmap(
        career_title=data.career_title,
        soc_code=data.soc_code,
        domain=data.domain,
        user_features=data.features,
        duration_months=data.duration_months or 6
    )
    return {
        "status": "success",
        "data": roadmap
    }

@router.post("/save", summary="Save a generated roadmap to user account")
def save_roadmap(
    data: RoadmapSaveRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    service = RoadmapService(db)
    saved = service.save_roadmap_to_db(current_user.id, data.roadmap)
    return {
        "status": "success",
        "message": "Roadmap saved successfully",
        "roadmap_id": str(saved.id)
    }

@router.get("/user", summary="Get all roadmaps saved by the current user")
def get_user_roadmaps(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    service = RoadmapService(db)
    roadmaps = service.get_user_roadmaps(current_user.id)
    result = []
    for rm in roadmaps:
        steps_data = []
        for s in rm.steps:
            steps_data.append({
                "id": str(s.id),
                "step_order": s.step_order,
                "month_timeline": s.month_timeline,
                "phase_name": s.phase_name,
                "title": s.title,
                "description": s.description,
                "topics": s.topics,
                "skills": s.skills,
                "projects": s.projects,
                "resources": s.resources,
                "is_completed": s.is_completed
            })
        completed_count = sum(1 for s in rm.steps if s.is_completed)
        total_count = len(rm.steps)
        result.append({
            "id": str(rm.id),
            "career_title": rm.career_title,
            "soc_code": rm.soc_code,
            "domain": rm.domain,
            "duration_months": rm.duration_months,
            "target_role_level": rm.target_role_level,
            "summary": rm.summary,
            "created_at": rm.created_at.isoformat(),
            "progress_percentage": round((completed_count / max(total_count, 1)) * 100, 1),
            "steps": steps_data
        })
    return {"status": "success", "data": result}

@router.patch("/step/{step_id}/toggle", summary="Toggle step completion status")
def toggle_step(
    step_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        step_uuid = uuid.UUID(step_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid step ID format")
    
    service = RoadmapService(db)
    step = service.toggle_step_completion(step_uuid, current_user.id)
    if not step:
        raise HTTPException(status_code=404, detail="Step not found")
    
    return {
        "status": "success",
        "step_id": str(step.id),
        "is_completed": step.is_completed
    }
