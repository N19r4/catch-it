# app/routes/lobby_routes.py
import logging
from fastapi import APIRouter, HTTPException
from app.models.lobby_model import Lobby, LobbyUpdate
from app.services.firebase_service import db
from app.security.passwords import hash_password
from datetime import datetime

logger = logging.getLogger(__name__)

router = APIRouter()
collection = db.collection("lobbies")


@router.post("/", response_model=Lobby)
async def create_lobby(lobby: Lobby):
    logger.info(
        f"Creating lobby: {lobby.id}",
        extra={"endpoint": "create_lobby", "lobby_id": lobby.id}
    )
    
    try:
        doc_ref = collection.document(lobby.id)
        doc_ref.set(lobby.dict())
        logger.info(f"Lobby created: {lobby.id}")
        return lobby
    except Exception as e:
        logger.error(
            f"Error creating lobby {lobby.id}: {str(e)}",
            extra={"endpoint": "create_lobby", "lobby_id": lobby.id, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=list[Lobby])
async def get_all_lobbies():
    logger.info("Getting all lobbies", extra={"endpoint": "get_all_lobbies"})
    
    try:
        docs = collection.stream()
        lobbies = []
        for doc in docs:
            try:
                lobbies.append(Lobby(**doc.to_dict()))
            except Exception as e:
                logger.warning(
                    f"Failed to parse lobby {doc.id}: {str(e)}",
                    extra={"lobby_id": doc.id, "error": str(e)}
                )
                continue
        
        logger.info(f"Retrieved {len(lobbies)} lobbies")
        return lobbies
    except Exception as e:
        logger.error(
            f"Error getting all lobbies: {str(e)}",
            extra={"endpoint": "get_all_lobbies", "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{lobby_id}", response_model=Lobby)
async def get_lobby(lobby_id: str):
    logger.info(
        f"Getting lobby: {lobby_id}",
        extra={"endpoint": "get_lobby", "lobby_id": lobby_id}
    )
    
    try:
        doc = collection.document(lobby_id).get()
        if not doc.exists:
            logger.warning(f"Lobby not found: {lobby_id}")
            raise HTTPException(status_code=404, detail="Lobby not found")
        
        logger.info(f"Lobby retrieved: {lobby_id}")
        return Lobby(**doc.to_dict())
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error getting lobby {lobby_id}: {str(e)}",
            extra={"endpoint": "get_lobby", "lobby_id": lobby_id, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{lobby_id}", response_model=Lobby)
async def update_lobby(lobby_id: str, lobby_data: LobbyUpdate):
    logger.info(
        f"Updating lobby: {lobby_id}",
        extra={"endpoint": "update_lobby", "lobby_id": lobby_id}
    )
    
    try:
        doc_ref = collection.document(lobby_id)
        doc = doc_ref.get()
        if not doc.exists:
            logger.warning(f"Update failed: lobby not found: {lobby_id}")
            raise HTTPException(status_code=404, detail="Lobby not found")

        updates = {k: v for k, v in lobby_data.dict().items() if v is not None}
        updates["updatedAt"] = datetime.utcnow()

        doc_ref.update(updates)
        updated_doc = doc_ref.get().to_dict()
        logger.info(f"Lobby updated: {lobby_id}")
        return Lobby(**updated_doc)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error updating lobby {lobby_id}: {str(e)}",
            extra={"endpoint": "update_lobby", "lobby_id": lobby_id, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{lobby_id}")
async def delete_lobby(lobby_id: str):
    logger.info(
        f"Deleting lobby: {lobby_id}",
        extra={"endpoint": "delete_lobby", "lobby_id": lobby_id}
    )
    
    try:
        doc_ref = collection.document(lobby_id)
        if not doc_ref.get().exists:
            logger.warning(f"Delete failed: lobby not found: {lobby_id}")
            raise HTTPException(status_code=404, detail="Lobby not found")

        doc_ref.delete()
        logger.info(f"Lobby deleted: {lobby_id}")
        return {"status": "deleted", "lobby_id": lobby_id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error deleting lobby {lobby_id}: {str(e)}",
            extra={"endpoint": "delete_lobby", "lobby_id": lobby_id, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))