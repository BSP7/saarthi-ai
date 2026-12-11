from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router as api_router
from dotenv import load_dotenv
from db.base import Base
from db.session import engine
from ai.recommendation_v2 import load_resources
from config import get_settings

# Load environment variables
load_dotenv()
settings = get_settings()

app = FastAPI(
    title="Saarthi AI Backend",
    description="API for the Saarthi AI Career Guidance Platform",
    version="1.0.0"
)

@app.on_event("startup")
def on_startup():
    # Auto-create tables if they don't exist
    try:
        Base.metadata.create_all(bind=engine)
        print("Database tables initialized successfully.")
    except Exception as e:
        print(f"Note on DB initialization: {e}")
    # Pre-warm AI resources
    try:
        load_resources()
        print("AI models and O*NET dataset pre-warmed.")
    except Exception as e:
        print(f"Note on AI warmup: {e}")

# Configure CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to Saarthi AI API", "status": "online"}

