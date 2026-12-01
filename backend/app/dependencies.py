from fastapi import Cookie, HTTPException
from bson import ObjectId
import jwt

from app.db.mongo import get_db
from app.services.auth_service import decode_access_token
from app.models.serializer import serialize_document


async def get_current_user(
    access_token: str | None = Cookie(default=None)
) -> dict:

    if not access_token:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    try:
        payload = decode_access_token(access_token)
        user_id = payload.get("sub")

        if not user_id or not ObjectId.is_valid(user_id):
            raise HTTPException(
                status_code=401,
                detail="Invalid token."
            )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token."
        )

    db = get_db()

    user = await db.users.find_one(
        {"_id": ObjectId(user_id)},
        {"password_hash": 0}
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found."
        )

    return serialize_document(user)