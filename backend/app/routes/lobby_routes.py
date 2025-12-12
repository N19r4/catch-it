# app/routes/lobby_routes.py
from fastapi import APIRouter, HTTPException
from app.models.lobby_model import Lobby, LobbyUpdate
from app.services.firebase_service import db
from app.security.passwords import hash_password
from datetime import datetime

router = APIRouter()
collection = db.collection("lobbies")


@router.post("/", response_model=Lobby)
async def create_lobby(lobby: Lobby):
    doc_ref = collection.document(lobby.id)
    doc_ref.set(lobby.dict())
    return lobby


@router.get("/", response_model=list[Lobby])
async def get_all_lobbies():
    docs = collection.stream()
    lobbies = [Lobby(**doc.to_dict()) for doc in docs]
    return lobbies


@router.get("/{lobby_id}", response_model=Lobby)
async def get_lobby(lobby_id: str):
    doc = collection.document(lobby_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Lobby not found")
    return Lobby(**doc.to_dict())


@router.put("/{lobby_id}", response_model=Lobby)
async def update_lobby(lobby_id: str, lobby_data: LobbyUpdate):
    doc_ref = collection.document(lobby_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Lobby not found")

    updates = {k: v for k, v in lobby_data.dict().items() if v is not None}
    updates["updatedAt"] = datetime.utcnow()

    doc_ref.update(updates)
    updated_doc = doc_ref.get().to_dict()
    return Lobby(**updated_doc)


@router.delete("/{lobby_id}")
async def delete_lobby(lobby_id: str):
    doc_ref = collection.document(lobby_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Lobby not found")

    doc_ref.delete()
    return {"status": "deleted", "lobby_id": lobby_id}