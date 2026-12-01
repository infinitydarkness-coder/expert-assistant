from fastapi import APIRouter, Depends, HTTPException
from pymongo import ReturnDocument

from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.schemas.preferences import (
    WorkspacePreferences,
    PreferencesUpdate
)

router = APIRouter(
    prefix="/api/preferences",
    tags=["Preferences"]
)


@router.get("", response_model=WorkspacePreferences)
async def get_preferences(
    current_user: dict = Depends(get_current_user)
):
    db = get_db()

    document = await db.preferences.find_one({
        "owner_id": current_user["id"]
    })

    if not document:
        return WorkspacePreferences()

    return WorkspacePreferences.model_validate(document)


@router.patch("", response_model=WorkspacePreferences)
async def update_preferences(
    payload: PreferencesUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()

    updates = payload.model_dump(exclude_unset=True)

    if not updates or any(v is None for v in updates.values()):
        raise HTTPException(
            status_code=400,
            detail="Provide valid preference values."
        )

    defaults = WorkspacePreferences().model_dump()

    insert_defaults = {
        key: value
        for key, value in defaults.items()
        if key not in updates
    }

    document = await db.preferences.find_one_and_update(
        {"owner_id": current_user["id"]},
        {
            "$set": updates,
            "$setOnInsert": insert_defaults
        },
        upsert=True,
        return_document=ReturnDocument.AFTER
    )

    return WorkspacePreferences.model_validate(document)