"""Authentication service — register, login, logout, token refresh."""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from ..models.user import User, UserSession
from ..schemas.auth import RegisterRequest, LoginRequest, TokenResponse
from ..core.security import (
    get_password_hash, verify_password,
    create_access_token, create_refresh_token, decode_token,
)
from ..core.config import settings


class AuthService:
    @staticmethod
    def register(db: Session, req: RegisterRequest) -> User:
        if db.query(User).filter(User.email == req.email).first():
            raise HTTPException(status_code=400, detail="Email already registered")
        if db.query(User).filter(User.username == req.username).first():
            raise HTTPException(status_code=400, detail="Username already taken")

        user = User(
            email=req.email,
            username=req.username,
            hashed_password=get_password_hash(req.password),
            full_name=req.full_name or "",
            phone=req.phone or "",
            role=req.role if req.role in ("citizen", "driver", "police") else "citizen",
            is_active=True,
            is_verified=False,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def login(db: Session, req: LoginRequest) -> TokenResponse:
        user = db.query(User).filter(User.email == req.email).first()
        if not user or not verify_password(req.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )
        if not user.is_active:
            raise HTTPException(status_code=403, detail="Account deactivated")

        access_token = create_access_token({"sub": str(user.id)})
        refresh_token = create_refresh_token({"sub": str(user.id)})

        # Store refresh token
        session = UserSession(
            user_id=user.id,
            refresh_token=refresh_token,
            expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
        db.add(session)
        db.commit()

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user_id=user.id,
            role=user.role,
        )

    @staticmethod
    def refresh_token(db: Session, refresh_token: str) -> TokenResponse:
        payload = decode_token(refresh_token)
        if not payload or payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid refresh token")

        session = db.query(UserSession).filter(
            UserSession.refresh_token == refresh_token,
            UserSession.is_active == True,
        ).first()
        if not session or session.expires_at < datetime.utcnow():
            raise HTTPException(status_code=401, detail="Refresh token expired")

        user = db.query(User).filter(User.id == session.user_id).first()
        if not user or not user.is_active:
            raise HTTPException(status_code=401, detail="User not found")

        # Rotate tokens
        session.is_active = False
        new_access = create_access_token({"sub": str(user.id)})
        new_refresh = create_refresh_token({"sub": str(user.id)})
        new_session = UserSession(
            user_id=user.id,
            refresh_token=new_refresh,
            expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
        db.add(new_session)
        db.commit()

        return TokenResponse(
            access_token=new_access,
            refresh_token=new_refresh,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user_id=user.id,
            role=user.role,
        )

    @staticmethod
    def logout(db: Session, refresh_token: str):
        session = db.query(UserSession).filter(
            UserSession.refresh_token == refresh_token
        ).first()
        if session:
            session.is_active = False
            db.commit()
