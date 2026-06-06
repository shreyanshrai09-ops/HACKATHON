from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class RegisterRequest(BaseModel):
    email: str = Field(..., example="user@trafficsense.ai")
    username: str = Field(..., min_length=3, max_length=50, example="shreyas_patel")
    password: str = Field(..., min_length=6, example="SecurePass123")
    full_name: Optional[str] = Field(None, example="Shreyas Patel")
    phone: Optional[str] = Field(None, example="+91 98765 43210")
    role: Optional[str] = Field("citizen", example="citizen")


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int   # seconds
    user_id: int
    role: str


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: str


class MessageResponse(BaseModel):
    message: str
    success: bool = True
