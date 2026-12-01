from app.routers.crud import create_crud_router
from app.schemas.event import EventCreate, EventUpdate, EventOut

router = create_crud_router(
    resource="events",
    create_schema=EventCreate,
    update_schema=EventUpdate,
    out_schema=EventOut,
    required_fields=("title", "starts_at"),
    sort_field="starts_at",
    sort_order=1
)