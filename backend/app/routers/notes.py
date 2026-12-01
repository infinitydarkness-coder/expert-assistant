from app.routers.crud import create_crud_router
from app.schemas.note import NoteCreate, NoteUpdate, NoteOut

router = create_crud_router(
    resource="notes",
    create_schema=NoteCreate,
    update_schema=NoteUpdate,
    out_schema=NoteOut,
    required_fields=("title", "content", "tags")
)