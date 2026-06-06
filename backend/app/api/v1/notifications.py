"""Module 16 — Notification Service API."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ...core.dependencies import get_db, get_current_user
from ...models.notification import Notification, NotificationPreference
from ...schemas.notification import NotificationPreferenceUpdate

router = APIRouter(prefix="/notifications", tags=["Module 16 — Notification Service"])


@router.get("", summary="Get notifications (user-specific or global)")
def get_notifications(
    limit: int = Query(20, le=100),
    unread_only: bool = Query(False),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    q = db.query(Notification)
    if current_user:
        q = q.filter(
            (Notification.user_id == current_user.id) | (Notification.user_id.is_(None))
        )
    else:
        q = q.filter(Notification.user_id.is_(None))
    if unread_only:
        q = q.filter(Notification.is_read == False)
    notifs = q.order_by(Notification.created_at.desc()).limit(limit).all()
    return [
        {
            "id": n.id, "notification_type": n.notification_type,
            "title": n.title, "message": n.message,
            "severity": n.severity, "is_read": n.is_read,
            "created_at": n.created_at.isoformat(),
        }
        for n in notifs
    ]


@router.put("/{notification_id}/read", summary="Mark notification as read")
def mark_read(notification_id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if notif:
        notif.is_read = True
        db.commit()
    return {"success": True}


@router.get("/preferences", summary="Get notification preferences")
def get_preferences(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if not current_user:
        return {"message": "Auth required for preferences"}
    pref = db.query(NotificationPreference).filter(
        NotificationPreference.user_id == current_user.id
    ).first()
    if not pref:
        return {
            "traffic_alerts": True, "incident_alerts": True, "weather_alerts": True,
            "emergency_alerts": True, "email_enabled": True, "push_enabled": True,
        }
    return pref


@router.put("/preferences", summary="Update notification preferences")
def update_preferences(
    req: NotificationPreferenceUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if not current_user:
        return {"success": False, "message": "Auth required"}
    pref = db.query(NotificationPreference).filter(
        NotificationPreference.user_id == current_user.id
    ).first()
    if not pref:
        pref = NotificationPreference(user_id=current_user.id)
        db.add(pref)
    for field, value in req.model_dump(exclude_none=True).items():
        setattr(pref, field, value)
    db.commit()
    return {"success": True, "message": "Preferences updated"}
