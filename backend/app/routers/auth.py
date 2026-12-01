from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Response
from pymongo.errors import DuplicateKeyError

from app.core.config import settings
from app.db.mongo import get_db
from app.dependencies import get_current_user
from app.schemas.auth import UserRegister, UserLogin, UserOut
from app.models.serializer import serialize_document
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def set_auth_cookie(response: Response, user_id: str):
    response.set_cookie(
        key="access_token",
        value=create_access_token(user_id),
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/"
    )


@router.post("/register", response_model=UserOut, status_code=201)
async def register(payload: UserRegister, response: Response):
    db = get_db()

    email = str(payload.email).lower()

    document = {
        "full_name": payload.full_name,
        "email": email,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc),
    }

    try:
        result = await db.users.insert_one(document)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="Email already registered."
        )

    document["_id"] = result.inserted_id

    set_auth_cookie(response, str(result.inserted_id))

    return serialize_document(document)


@router.post("/login", response_model=UserOut)
async def login(payload: UserLogin, response: Response):
    db = get_db()

    user = await db.users.find_one({
        "email": str(payload.email).lower()
    })

    if not user or not verify_password(
        payload.password, user["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    set_auth_cookie(response, str(user["_id"]))

    return serialize_document(user)


@router.get("/me", response_model=UserOut)
async def get_me(
    current_user: dict = Depends(get_current_user)
):
    return current_user


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        "access_token",
        path="/",
        secure=settings.COOKIE_SECURE,
        httponly=True,
        samesite="lax"
    )

    return {"message": "Logged out successfully"}