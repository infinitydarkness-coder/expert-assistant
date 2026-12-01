from datetime import datetime
from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    content: str = Field(min_length=1, max_length=50000)
    tags: list[str] = Field(default_factory=list)
    category_id: str | None = None


class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    content: str | None = Field(default=None, min_length=1, max_length=50000)
    tags: list[str] | None = None
    category_id: str | None = None


class NoteOut(NoteCreate):
    id: str
    owner_id: str
    created_at: datetime
    updated_at: datetime