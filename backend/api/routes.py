from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any

from api.v1.auth import router as auth_router
from api.v1.profile import router as profile_router
from api.v1.system import router as system_router

router = APIRouter()

# Include V1 Routers
router.include_router(system_router, tags=["System"])
router.include_router(auth_router, prefix="/v1/auth", tags=["Authentication"])
router.include_router(profile_router, prefix="/v1/profile", tags=["Profile"])


# --- V2 API for 30-feature Two-Stage Architecture ---

from ai.recommendation_v2 import generate_recommendations_v2

class AssessmentDataV2(BaseModel):
    user_id: str
    features: Dict[str, float]

@router.post("/v2/recommendation/generate")
def get_recommendations_v2(data: AssessmentDataV2):
    """
    Generate career recommendations using the V2 architecture.
    Expects exactly 30 features and returns Top 3 Domains + Top 5 Occupations using Cosine Similarity.
    """
    results = generate_recommendations_v2(data.features)
    
    return {
        "status": "success" if "error" not in results else "error",
        "user_id": data.user_id,
        "results": results
    }
