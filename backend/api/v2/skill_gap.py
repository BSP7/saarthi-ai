from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict, Optional, Any
from sqlalchemy.orm import Session
from api.dependencies import get_db
from services.skill_gap_service import SkillGapService

router = APIRouter()

class SkillGapRequest(BaseModel):
    user_id: Optional[str] = None
    soc_code: Optional[str] = None
    career_title: Optional[str] = None
    features: Dict[str, float]

@router.post("/skill-gap", summary="Generate Skill Gap Analysis for a career")
def get_skill_gap(data: SkillGapRequest):
    """
    Computes user skill strengths, critical skill gaps, readiness score,
    and recommended certifications based on 30-feature profile vs career benchmark.
    """
    service = SkillGapService()
    results = service.analyze_skill_gap(
        user_features=data.features,
        soc_code=data.soc_code,
        career_title=data.career_title
    )

    if "error" in results:
        raise HTTPException(status_code=404, detail=results["error"])

    return {
        "status": "success",
        "data": results
    }
