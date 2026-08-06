from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from api.dependencies import get_db

router = APIRouter()

@router.get("/health", summary="Health Check")
def health_check():
    return {"status": "ok", "service": "Saarthi AI API"}

@router.get("/live", summary="Liveness Probe")
def liveness():
    return {"status": "alive"}

@router.get("/ready", summary="Readiness Probe")
def readiness(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ready", "database": "connected"}
    except Exception as e:
        return {"status": "not ready", "database": "disconnected", "error": str(e)}
