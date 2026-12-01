from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pymongo import ReturnDocument

from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.models.serializer import (
    serialize_document,
    parse_object_id,
)


def create_crud_router(
    resource,
    create_schema,
    update_schema,
    out_schema,
    required_fields=(),
    sort_field="created_at",
    sort_order=-1,
):
    router = APIRouter(
        prefix=f"/api/{resource}",
        tags=[resource.capitalize()]
    )

    @router.get("", response_model=list[out_schema])
    async def list_items(
        current_user: dict = Depends(get_current_user)
    ):
        collection = get_db()[resource]

        cursor = collection.find({
            "owner_id": current_user["id"]
        }).sort(sort_field, sort_order)

        documents = await cursor.to_list(length=200)

        return [
            serialize_document(doc)
            for doc in documents
        ]

    @router.post(
        "",
        response_model=out_schema,
        status_code=201
    )
    async def create_item(
        payload: create_schema,
        current_user: dict = Depends(get_current_user)
    ):
        collection = get_db()[resource]
        now = datetime.now(timezone.utc)

        document = {
            **payload.model_dump(),
            "owner_id": current_user["id"],
            "created_at": now,
            "updated_at": now,
        }

        result = await collection.insert_one(document)

        document["_id"] = result.inserted_id

        return serialize_document(document)

    @router.get("/{item_id}", response_model=out_schema)
    async def get_item(
        item_id: str,
        current_user: dict = Depends(get_current_user)
    ):
        document = await get_db()[resource].find_one({
            "_id": parse_object_id(item_id),
            "owner_id": current_user["id"]
        })

        if not document:
            raise HTTPException(
                status_code=404,
                detail="Resource not found."
            )

        return serialize_document(document)

    @router.patch(
        "/{item_id}",
        response_model=out_schema
    )
    async def update_item(
        item_id: str,
        payload: update_schema,
        current_user: dict = Depends(get_current_user)
    ):
        updates = payload.model_dump(exclude_unset=True)

        if not updates:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update."
            )

        for field in required_fields:
            if field in updates and updates[field] is None:
                raise HTTPException(
                    status_code=422,
                    detail=f"{field} cannot be null."
                )

        updates["updated_at"] = datetime.now(timezone.utc)

        document = await get_db()[resource].find_one_and_update(
            {
                "_id": parse_object_id(item_id),
                "owner_id": current_user["id"]
            },
            {"$set": updates},
            return_document=ReturnDocument.AFTER
        )

        if not document:
            raise HTTPException(
                status_code=404,
                detail="Resource not found."
            )

        return serialize_document(document)

    @router.delete("/{item_id}", status_code=204)
    async def delete_item(
        item_id: str,
        current_user: dict = Depends(get_current_user)
    ):
        result = await get_db()[resource].delete_one({
            "_id": parse_object_id(item_id),
            "owner_id": current_user["id"]
        })

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Resource not found."
            )

    return router