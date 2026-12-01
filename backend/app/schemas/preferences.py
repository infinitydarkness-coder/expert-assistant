from typing import Literal
from pydantic import BaseModel
from app.schemas.task import TaskPriority


class WorkspacePreferences(BaseModel):
    theme: Literal["light", "dark", "system"] = "system"
    compact_mode: bool = False
    default_task_priority: TaskPriority = "medium"
    daily_digest_enabled: bool = True


class PreferencesUpdate(BaseModel):
    theme: Literal["light", "dark", "system"] | None = None
    compact_mode: bool | None = None
    default_task_priority: TaskPriority | None = None
    daily_digest_enabled: bool | None = None