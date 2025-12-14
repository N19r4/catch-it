from fastapi import APIRouter, HTTPException, Query as FastQuery
from datetime import datetime, timedelta, UTC

from google.cloud.firestore_v1 import Query

from app.services.firebase_service import db
from app.services.boardgameio_service import create_boardgameio_match, join_boardgameio_match
from app.security.passwords import hash_password, verify_password
from app.models.match_model import (
    Match,
    MatchCreateRequest,
    MatchJoinRequest,
    MatchStartRequest,
    MatchLeaveRequest,
    MatchHeartbeatRequest
)

router = APIRouter(prefix="/games/catch-it/matches", tags=["matches"])
collection = db.collection("lobbies")  # <— MECZE = LOBBY

HEARTBEAT_TIMEOUT = timedelta(seconds=30)

@router.post("/create")
async def create_match(payload: MatchCreateRequest):
    if not payload.playerName.strip():
        raise HTTPException(status_code=400, detail="Player name cannot be empty")
    if payload.isPrivate and not payload.password:
        raise HTTPException(status_code=400, detail="Password required for private match")

    password_hash = None
    if payload.isPrivate and payload.password:
        password_hash = hash_password(payload.password)

    from datetime import datetime

    match = Match(
        name=payload.roomName or "Room",
        host=payload.playerName,
        players=[payload.playerName],
        maxPlayers=payload.numPlayers,
        isPrivate=payload.isPrivate,
        passwordHash=password_hash,  # ZAMIENNIK dla plain password
        status="Waiting",
        createdAt=datetime.now(UTC),
        updatedAt=datetime.now(UTC),
    )
    
    boardgameio_match_id = None
    player_credentials = None
    try:
        # Don't pass custom matchID - let boardgame.io generate its own
        result = await create_boardgameio_match(payload.numPlayers, None)
        boardgameio_match_id = result.get("matchID")
        
        join_result = await join_boardgameio_match(boardgameio_match_id, payload.playerName, "0")
        player_credentials = join_result.get("playerCredentials")
        
        # Use boardgame.io's matchID as our matchID
        match.id = boardgameio_match_id
    except Exception as e:
        print(f"!!! Warning: Boardgame.io integration failed: {str(e)}")
        print("!!! Match created in Firebase, client will connect directly to boardgame.io server")

    doc_ref = collection.document(match.id)
    match_data = match.dict()
    match_data["lastSeen"] = {
        payload.playerName: datetime.now(UTC)
    }
    doc_ref.set(match_data)

    return {
        "matchID": match.id,
        "owner": match.host,
        "numPlayers": match.maxPlayers,
        "isPrivate": match.isPrivate,
        "playerCredentials": player_credentials,
    }

@router.get("/public")
async def list_public_matches(
    page: int = FastQuery(1, ge=1),
    pageSize: int = FastQuery(10, ge=1, le=50),
):
    """
    Lista publicznych meczy z paginacją.
    page – numer strony (od 1)
    pageSize – liczba wyników na stronę
    """

    try:
        offset = (page - 1) * pageSize

        query = (
            collection.where("isPrivate", "==", False)
            .order_by("createdAt", direction=Query.DESCENDING)  # <-- DZIAŁA
            .offset(offset)
            .limit(pageSize)
        )

        docs = query.stream()
        items: list[Match] = []

        for doc in docs:
            data = doc.to_dict()
            data["id"] = data.get("id") or doc.id
            items.append(Match(**data))

        has_more = len(items) == pageSize

        return {
            "page": page,
            "pageSize": pageSize,
            "hasMore": has_more,
            "items": items,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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
        raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

    data = doc.to_dict()
    players = data.get("players", [])
    max_players = data.get("maxPlayers", len(players))
    is_private = data.get("isPrivate", False)

    # prywatny – trzeba hasło
    if is_private:
        stored_hash = data.get("passwordHash")
        if not stored_hash:
            raise HTTPException(status_code=500, detail="MATCH_MISCONFIGURED")

        if not payload.password or not verify_password(payload.password, stored_hash):
            raise HTTPException(status_code=401, detail="WRONG_PASSWORD")

    # po pobraniu players, przed sprawdzeniem pełności:
    if payload.playerName in players:
        # użytkownik już jest w lobby – traktujemy to jako nazwę zajętą
        raise HTTPException(status_code=409, detail="NAME_TAKEN")

    if len(players) >= max_players:
        raise HTTPException(status_code=409, detail="MATCH_FULL")

    # dodajemy gracza jeśli go nie ma
    player_credentials = None
    if payload.playerName not in players:
        players.append(payload.playerName)
        player_id = str(len(players) - 1)  # playerID is their index

        # Join the player on boardgame.io server
        try:
            join_result = await join_boardgameio_match(payload.matchID, payload.playerName, player_id)
            player_credentials = join_result.get("playerCredentials")
        except Exception as e:
            # Log error but don't fail - client can still connect directly
            print(f"Warning: Boardgame.io join failed: {str(e)}")

        last_seen = data.get("lastSeen") or {}
        last_seen[payload.playerName] = datetime.now(UTC)

        doc_ref.update(
            {
                "players": players,
                "lastSeen": last_seen,
                "updatedAt": datetime.now(UTC),
            }
        )
        data["players"] = players

    return {
        "success": True,
        "matchID": data["id"],
        "playerName": payload.playerName,
        "players": players,
        "numPlayers": max_players,
        "playerCredentials": player_credentials,  # Return credentials to frontend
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
            "updatedAt": datetime.now(UTC),
        }
    )

    return {"started": True}

@router.delete("/cleanup")
async def cleanup_matches():
    """
    Usuwa:
    - mecze starsze niż 1 dzień (po updatedAt)
    - mecze puste (brak graczy w lobby)
    """
    now = datetime.now(UTC)
    cutoff = now - timedelta(days=1)

    deleted_ids = set()

    # 1) Mecze starsze niż 1 dzień
    try:
        stale_query = collection.where("updatedAt", "<", cutoff)
        stale_docs = list(stale_query.stream())
        for doc in stale_docs:
            doc.reference.delete()
            deleted_ids.add(doc.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error cleaning stale matches: {e}")

    # 2) Mecze puste (brak graczy lub pusta lista)
    try:
        # osobno, bo Firestore nie ma OR na polu w tej wersji
        all_docs = collection.stream()
        empty_docs = []
        for doc in all_docs:
            if doc.id in deleted_ids:
                continue  # już usunięty w poprzednim kroku

            data = doc.to_dict() or {}
            players = data.get("players", [])

            if not players or len(players) == 0:
                empty_docs.append(doc)

        for doc in empty_docs:
            doc.reference.delete()
            deleted_ids.add(doc.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error cleaning empty matches: {e}")

    return {
        "deletedCount": len(deleted_ids),
        "deletedIDs": list(deleted_ids),
    }

@router.post("/leave")
async def leave_match(payload: MatchLeaveRequest):
    """
    Idempotentny leave:
    - jeśli lobby nie istnieje -> success True (już usunięte)
    - jeśli gracza nie ma w lobby -> success True (już wyszedł)
    - jeśli wychodzi host -> usuwa lobby
    - jeśli po wyjściu pusto -> usuwa lobby
    - w innym przypadku usuwa gracza z listy i aktualizuje updatedAt
    """
    doc_ref = collection.document(payload.matchID)
    doc = doc_ref.get()

    # ✅ Idempotentnie: lobby już nie istnieje
    if not doc.exists:
        return {
            "success": True,
            "matchID": payload.matchID,
            "playerName": payload.playerName,
            "deleted": True,
            "reason": "ALREADY_DELETED",
            "players": [],
        }

    data = doc.to_dict() or {}
    host = data.get("host")
    players = data.get("players", [])

    # ✅ Idempotentnie: gracz już nie jest w lobby
    if payload.playerName not in players:
        return {
            "success": True,
            "matchID": payload.matchID,
            "playerName": payload.playerName,
            "deleted": False,
            "reason": "ALREADY_LEFT",
            "players": players,
            "numPlayers": data.get("maxPlayers", len(players)),
        }

    # ✅ Jeśli host wychodzi -> zamykamy lobby
    if payload.playerName == host:
        doc_ref.delete()
        return {
            "success": True,
            "matchID": payload.matchID,
            "playerName": payload.playerName,
            "deleted": True,
            "reason": "HOST_LEFT",
            "players": [],
        }

    # usuń gracza
    players = [p for p in players if p != payload.playerName]

    # jeśli pusto -> usuń lobby
    if len(players) == 0:
        doc_ref.delete()
        return {
            "success": True,
            "matchID": payload.matchID,
            "playerName": payload.playerName,
            "deleted": True,
            "reason": "EMPTY",
            "players": [],
        }

    # update lobby
    doc_ref.update(
        {
            "players": players,
            "updatedAt": datetime.utcnow(),
        }
    )

    return {
        "success": True,
        "matchID": payload.matchID,
        "playerName": payload.playerName,
        "deleted": False,
        "reason": "LEFT",
        "players": players,
        "numPlayers": data.get("maxPlayers", len(players)),
    }


@router.post("/{matchID}/heartbeat")
async def match_heartbeat(matchID: str, payload: MatchHeartbeatRequest):
    doc_ref = collection.document(matchID)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

    data = doc.to_dict() or {}
    players: list[str] = data.get("players", [])
    max_players = data.get("maxPlayers", len(players))
    host = data.get("host")

    if payload.playerName not in players:
        # tu możesz zamiast 404 dodać auto-join, ale na razie bądźmy restrykcyjni
        raise HTTPException(status_code=404, detail="PLAYER_NOT_IN_MATCH")

    now = datetime.now(UTC)
    last_seen = data.get("lastSeen") or {}

    # aktualizujemy lastSeen dla tego gracza
    last_seen[payload.playerName] = now

    # wyliczamy aktywnych graczy (nie starsi niż 30s)
    cutoff = now - HEARTBEAT_TIMEOUT
    active_players: list[str] = []

    for p in players:
        ts = last_seen.get(p)
        if isinstance(ts, datetime) and ts >= cutoff:
            active_players.append(p)
        elif ts is None:
            # brak wpisu lastSeen – możesz potraktować jako aktywny lub nie.
            # Ja przyjmę, że jeszcze aktywny, żeby nie wycinać „starych” na starcie.
            active_players.append(p)
        else:
            # gracz nieaktywny – usuwamy go z mapy
            last_seen.pop(p, None)

    # aktualizacja dokumentu w Firestore
    doc_ref.update(
        {
            "players": active_players,
            "lastSeen": last_seen,
            "updatedAt": now,
        }
    )

    all_players_joined = len(active_players) >= max_players

    return {
        "matchID": data.get("id", matchID),
        "owner": host,
        "players": active_players,       # tylko aktywni
        "numPlayers": max_players,
        "allPlayersJoined": all_players_joined,
    }


@router.delete("/_wipe_all")
async def wipe_all_matches(secret: str):
    """
    TEST ONLY — Usuwa WSZYSTKIE mecze z bazy danych.
    Wymaga podania sekretu, aby nikt przypadkiem nie wyczyścił bazy.
    """
    TEST_SECRET = "DELETE_EVERYTHING"  # możesz ustawić w env

    if secret != TEST_SECRET:
        raise HTTPException(status_code=403, detail="Forbidden")

    try:
        docs = collection.stream()
        deleted = 0

        for doc in docs:
            doc.reference.delete()
            deleted += 1

        return {
            "success": True,
            "deletedCount": deleted
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error wiping DB: {e}")