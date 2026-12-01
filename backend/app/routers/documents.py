from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    UploadFile,
    HTTPException,
)
from pydantic import BaseModel
from typing import Literal

from app.core.config import settings
from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.models.serializer import serialize_document

router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

MAX_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx", ".md"}


class DocumentOut(BaseModel):
    id: str
    filename: str
    content_type: str
    size_bytes: int
    status: Literal["uploaded", "indexed"]
    owner_id: str
    created_at: datetime


@router.get("", response_model=list[DocumentOut])
async def list_documents(
    current_user: dict = Depends(get_current_user)
):
    cursor = get_db().documents.find({
        "owner_id": current_user["id"]
    }).sort("created_at", -1)

    documents = await cursor.to_list(length=200)

    return [
        serialize_document(doc)
        for doc in documents
    ]


@router.post("/upload", response_model=DocumentOut, status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    filename = Path(file.filename or "document").name
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        await file.close()
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type."
        )

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    stored_name = f"{uuid4().hex}{extension}"
    path = upload_dir / stored_name

    size = 0

    try:
        with path.open("wb") as output:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)

                if size > MAX_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File exceeds 10 MB."
                    )

                output.write(chunk)

        document = {
            "filename": filename,
            "stored_name": stored_name,
            "content_type": (
                file.content_type or "application/octet-stream"
            ),
            "size_bytes": size,
            "status": "uploaded",
            "owner_id": current_user["id"],
            "created_at": datetime.now(timezone.utc),
        }

        result = await get_db().documents.insert_one(document)

        document["_id"] = result.inserted_id

        return serialize_document(document)

    except Exception:
        path.unlink(missing_ok=True)
        raise

    finally:
        await file.close()