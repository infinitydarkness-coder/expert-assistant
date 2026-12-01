from app.routers.crud import create_crud_router
from app.schemas.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryOut
)

router = create_crud_router(
    resource="categories",
    create_schema=CategoryCreate,
    update_schema=CategoryUpdate,
    out_schema=CategoryOut,
    required_fields=("name", "color")
)
