from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session
from api.dependencies import get_db
from schemas.user import UserCreate, UserLogin, UserResponse
from schemas.token import Token
from services.authentication_service import AuthenticationService
from core.rate_limiter import rate_limiter
from config import get_settings

router = APIRouter()
settings = get_settings()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED, summary="Register a new user")
async def register(
    user_in: UserCreate, 
    request: Request,
    db: Session = Depends(get_db)
):
    """
    Register a new user in the system.
    Requires full name, valid email, and strong password.
    """
    await rate_limiter.check_rate_limit(request)
    auth_service = AuthenticationService(db)
    user = auth_service.register(
        full_name=user_in.full_name,
        email=user_in.email,
        password=user_in.password,
        ip_address=request.client.host if request.client else None,
        device=request.headers.get("user-agent")
    )
    return user

@router.post("/login", response_model=Token, summary="Login and get tokens")
async def login(
    user_in: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """
    Authenticate user and issue Access and Refresh tokens.
    Refresh token is set as an HttpOnly cookie.
    """
    # Rate Limiting
    await rate_limiter.check_rate_limit(request)
    
    auth_service = AuthenticationService(db)
    access_token, refresh_token = auth_service.authenticate(
        email=user_in.email,
        password=user_in.password,
        ip_address=request.client.host if request.client else None,
        device=request.headers.get("user-agent")
    )
    
    # Set Refresh Token in HttpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=not settings.DEBUG,
        samesite="none" if not settings.DEBUG else "lax",
        max_age=7 * 24 * 60 * 60 # 7 days
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/refresh", response_model=Token, summary="Refresh access token")
def refresh_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """
    Rotate refresh token and issue a new access token.
    """
    from services.session_service import SessionService
    from repositories.session_repository import SessionRepository
    from services.token_service import TokenService
    from core.exceptions import AuthenticationError

    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise AuthenticationError("Refresh token missing")

    session_service = SessionService(SessionRepository(db))
    user_id, new_refresh_token = session_service.validate_and_rotate_refresh_token(refresh_token)
    
    if not user_id:
        response.delete_cookie("refresh_token")
        raise AuthenticationError("Invalid or expired refresh token")
        
    access_token = TokenService.create_access_token(data={"sub": str(user_id)})
    
    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=not settings.DEBUG,
        samesite="none" if not settings.DEBUG else "lax",
        max_age=7 * 24 * 60 * 60
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout", summary="Logout user")
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """
    Revoke refresh token and clear cookie.
    """
    refresh_token = request.cookies.get("refresh_token")
    if refresh_token:
        from services.session_service import SessionService
        from repositories.session_repository import SessionRepository
        session_service = SessionService(SessionRepository(db))
        session_service.logout(refresh_token)
        
    response.delete_cookie("refresh_token")
    return {"message": "Successfully logged out"}
