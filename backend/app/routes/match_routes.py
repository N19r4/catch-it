from fastapi import APIRouter, HTTPException
from datetime import datetime

from app.services.firebase_service import db
from app.models.lobby_model import Lobby
from app.models.match_model import (
    MatchCreateRequest,
    MatchJoinRequest,
    MatchStartRequest,
)

router = APIRouter(prefix="/matches", tags=["matches"])
collection = db.collection("lobbies")  # <— MECZE = LOBBY


@router.post("/create")
async def create_match(payload: MatchCreateRequest):
    # Tworzymy Lobby, które będzie naszym „matchem”
    lobby = Lobby(
        name=payload.roomName or "Room",
        host=payload.playerName,
        players=[payload.playerName],
        maxPlayers=payload.numPlayers,
        isPrivate=payload.isPrivate,
        password=payload.password if payload.isPrivate else None,
        status="Waiting",
    )

    doc_ref = collection.document(lobby.id)
    doc_ref.set(lobby.dict())

    # Zwrotka zgodnie ze specyfikacją
    return {
        "matchID": lobby.id,
        "owner": lobby.host,
        "numPlayers": lobby.maxPlayers,
        "isPrivate": lobby.isPrivate,
    }


@router.get("/{matchID}")
async def get_match(matchID: str):
    doc = collection.document(matchID).get()
    if not doc.exists:
        return {"exists": False}

    data = doc.to_dict()
    players = data.get("players", [])
    max_players = data.get("maxPlayers", len(players))

    return {
        "exists": True,
        "isPrivate": data.get("isPrivate", False),
        "numPlayers": max_players,
        "currentPlayers": len(players),
    }


@router.post("/join")
async def join_match(payload: MatchJoinRequest):
    doc_ref = collection.document(payload.matchID)
    doc = doc_ref.get()

    if not doc.exists:
        return {
            "success": False,
            "error": "MATCH_NOT_FOUND",
        }

    data = doc.to_dict()
    players = data.get("players", [])
    max_players = data.get("maxPlayers", len(players))
    is_private = data.get("isPrivate", False)

    # prywatny – trzeba hasło
    if is_private:
        if not payload.password or payload.password != data.get("password"):
            return {
                "success": False,
                "error": "WRONG_PASSWORD",
            }

    # pełny
    if len(players) >= max_players and payload.playerName not in players:
        return {
            "success": False,
            "error": "MATCH_FULL",
        }

    # dodajemy gracza jeśli go nie ma
    if payload.playerName not in players:
        players.append(payload.playerName)
        doc_ref.update(
            {
                "players": players,
                "updatedAt": datetime.utcnow(),
            }
        )
        data["players"] = players

    return {
        "success": True,
        "matchID": data["id"],
        "playerName": payload.playerName,
        "players": players,
        "numPlayers": max_players,
    }


@router.get("/{matchID}/status")
async def get_match_status(matchID: str):
    doc = collection.document(matchID).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Match not found")

    data = doc.to_dict()
    players = data.get("players", [])
    max_players = data.get("maxPlayers", len(players))

    all_players_joined = len(players) >= max_players

    return {
        "matchID": data["id"],
        "owner": data["host"],
        "players": players,
        "numPlayers": max_players,
        "allPlayersJoined": all_players_joined,
    }


@router.post("/{matchID}/start")
async def start_match(matchID: str, payload: MatchStartRequest):
    doc_ref = collection.document(matchID)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Match not found")

    data = doc.to_dict()

    # tylko host/owner może startować
    if payload.initiator != data.get("host"):
        raise HTTPException(status_code=403, detail="Only owner can start the match")

    doc_ref.update(
        {
            "status": "Started",
            "updatedAt": datetime.utcnow(),
        }
    )

    return {"started": True}