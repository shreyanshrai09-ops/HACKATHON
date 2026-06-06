"""Module 2 — User Management API."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.dependencies import get_db, get_current_user, require_auth
from ...schemas.user import (
    UserProfileResponse, UpdateProfileRequest, UpdatePreferencesRequest,
    VehicleCreate, SavedRouteCreate,
)
from ...models.user import User, Vehicle, SavedRoute

router = APIRouter(prefix="/users", tags=["Module 2 — User Management"])


@router.get("/profile", summary="Get current user profile")
def get_profile(current_user: User = Depends(require_auth)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "full_name": current_user.full_name,
        "phone": current_user.phone,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "home_address": current_user.home_address,
        "office_address": current_user.office_address,
        "commute_preference": current_user.commute_preference,
        "created_at": current_user.created_at.isoformat(),
    }


@router.put("/update", summary="Update profile details")
def update_profile(
    req: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_auth),
):
    for field, value in req.model_dump(exclude_none=True).items():
        setattr(current_user, field, value)
    db.commit()
    return {"success": True, "message": "Profile updated"}


@router.put("/preferences", summary="Update commute preferences")
def update_preferences(
    req: UpdatePreferencesRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_auth),
):
    for field, value in req.model_dump(exclude_none=True).items():
        setattr(current_user, field, value)
    db.commit()
    return {"success": True, "message": "Preferences updated"}


@router.get("/favorites", summary="Get saved routes")
def get_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_auth),
):
    routes = db.query(SavedRoute).filter(SavedRoute.user_id == current_user.id).all()
    return [
        {
            "id": r.id, "name": r.name,
            "source_address": r.source_address, "dest_address": r.dest_address,
            "route_mode": r.route_mode,
        }
        for r in routes
    ]


@router.post("/favorites", summary="Save a route")
def add_favorite(
    req: SavedRouteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_auth),
):
    route = SavedRoute(user_id=current_user.id, **req.model_dump())
    db.add(route)
    db.commit()
    return {"success": True, "id": route.id}


@router.post("/vehicles", summary="Add a vehicle")
def add_vehicle(
    req: VehicleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_auth),
):
    vehicle = Vehicle(user_id=current_user.id, **req.model_dump())
    db.add(vehicle)
    db.commit()
    return {"success": True, "id": vehicle.id}
