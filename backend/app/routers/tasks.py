from app.routers.crud import create_crud_router
from app.schemas.task import TaskCreate, TaskUpdate, TaskOut

router = create_crud_router(
    resource="tasks",
    create_schema=TaskCreate,
    update_schema=TaskUpdate,
    out_schema=TaskOut,
    required_fields=("title", "status", "priority")
)