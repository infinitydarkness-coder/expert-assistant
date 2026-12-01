from bson import ObjectId
from fastapi import HTTPException


def serialize_document(document: dict) -> dict:
    result = dict(document)
    result["id"] = str(result.pop("_id"))
    return result


def parse_object_id(raw_id: str) -> ObjectId:
    if not ObjectId.is_valid(raw_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid resource ID format."
        )

    return ObjectId(raw_id)