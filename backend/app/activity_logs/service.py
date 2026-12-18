from app.activity_logs.models import ActivityLogModel
from typing import Optional, Any
from sqlalchemy.orm import Session

def create_activity_log(db: Session, user_id: Optional[int], action: str, entity_type: str, description: str, entity_id: Optional[int] = None, old_values: Optional[dict[str, Any]] = None, new_values: Optional[dict[str, Any]] = None):
    activity = ActivityLogModel(
        user_id = user_id,
        action = action,
        entity_type = entity_type,
        entity_id = entity_id,
        description = description,
        old_values = old_values,
        new_values = new_values
    )
    db.add(activity)
    return activity
