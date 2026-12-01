from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase
from app.core.config import settings


class MongoManager:
    client: AsyncMongoClient | None = None
    db: AsyncDatabase | None = None


mongo = MongoManager()


async def connect_to_mongo() -> None:
    mongo.client = AsyncMongoClient(
        settings.MONGODB_URI,
        tz_aware=True
    )

    mongo.db = mongo.client[settings.MONGODB_DB_NAME]

    await mongo.client.admin.command("ping")

    await mongo.db.users.create_index(
        "email", unique=True
    )

    await mongo.db.preferences.create_index(
        "owner_id", unique=True
    )

    for name in [
        "tasks",
        "notes",
        "events",
        "categories",
        "documents"
    ]:
        await mongo.db[name].create_index("owner_id")


async def close_mongo_connection() -> None:
    if mongo.client is not None:
        await mongo.client.close()
        mongo.client = None
        mongo.db = None


def get_db() -> AsyncDatabase:
    if mongo.db is None:
        raise RuntimeError(
            "Database connection is not initialized."
        )

    return mongo.db