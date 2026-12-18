from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, Any

class ActivityLogSchema(BaseModel):
    id: int
    user_id: Optional[int] = None
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    description: str
    old_values: Optional[dict[str, Any]] = None
    new_values: Optional[dict[str, Any]] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)