"""Module 1 — Authentication API."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...core.dependencies import get_db
from ...schemas.auth import RegisterRequest, LoginRequest, TokenResponse, RefreshRequest, MessageResponse
from ...services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Module 1 — Authentication"])


@router.post("/register", response_model=dict, summary="Register new user")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    user = AuthService.register(db, req)
    return {
        "success": True,
        "message": "User registered successfully",
        "user_id": user.id,
        "role": user.role,
    }


@router.post("/login", response_model=TokenResponse, summary="Login and get JWT tokens")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    return AuthService.login(db, req)


@router.post("/refresh", response_model=TokenResponse, summary="Rotate refresh token")
def refresh(req: RefreshRequest, db: Session = Depends(get_db)):
    return AuthService.refresh_token(db, req.refresh_token)


@router.post("/logout", response_model=MessageResponse, summary="Invalidate refresh token")
def logout(req: RefreshRequest, db: Session = Depends(get_db)):
    AuthService.logout(db, req.refresh_token)
    return MessageResponse(message="Logged out successfully")


@router.post("/forgot-password", response_model=MessageResponse, summary="Initiate password reset")
def forgot_password(req: dict, db: Session = Depends(get_db)):
    # In production: send reset email. Mock response for demo.
    return MessageResponse(message="If the email exists, a reset link has been sent.")
