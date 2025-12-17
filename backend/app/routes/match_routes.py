import logging
from fastapi import APIRouter, HTTPException, Query as FastQuery
from datetime import datetime, timedelta, timezone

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

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/games/catch-it/matches", tags=["matches"])
collection = db.collection("lobbies")  # <— MECZE = LOBBY

HEARTBEAT_TIMEOUT = timedelta(seconds=30)

@router.post("/create")
async def create_match(payload: MatchCreateRequest):
    logger.info(
        f"Creating match: playerName={payload.playerName}, numPlayers={payload.numPlayers}, isPrivate={payload.isPrivate}",
        extra={
            "endpoint": "create_match",
            "player_name": payload.playerName,
            "num_players": payload.numPlayers,
            "is_private": payload.isPrivate,
        }
    )
    
    try:
        if not payload.playerName.strip():
            logger.warning("Create match failed: empty player name")
            raise HTTPException(status_code=400, detail="Player name cannot be empty")
        
        if payload.isPrivate and not payload.password:
            logger.warning("Create match failed: private match requires password")
            raise HTTPException(status_code=400, detail="Password required for private match")

        password_hash = None
        if payload.isPrivate and payload.password:
            password_hash = hash_password(payload.password)
            logger.debug("Password hash created for private match")

        match = Match(
            name=payload.roomName or "Room",
            host=payload.playerName,
            players=[payload.playerName],
            maxPlayers=payload.numPlayers,
            isPrivate=payload.isPrivate,
            passwordHash=password_hash,
            status="Waiting",
            createdAt=datetime.now(timezone.utc),
            updatedAt=datetime.now(timezone.utc),
        )
        
        boardgameio_match_id = None
        player_credentials = None
        
        try:
            logger.info(f"Creating boardgame.io match for {payload.numPlayers} players")
            result = await create_boardgameio_match(payload.numPlayers, None)
            boardgameio_match_id = result.get("matchID")
            logger.info(f"Boardgame.io match created: {boardgameio_match_id}")
            
            join_result = await join_boardgameio_match(boardgameio_match_id, payload.playerName, "0")
            player_credentials = join_result.get("playerCredentials")
            logger.info(f"Player {payload.playerName} joined boardgame.io match")
            
            match.id = boardgameio_match_id
        except Exception as e:
            logger.warning(
                f"Boardgame.io integration failed, continuing without it: {str(e)}",
                extra={
                    "endpoint": "create_match",
                    "error": str(e),
                    "player_name": payload.playerName,
                },
                exc_info=True
            )
            # Generate fallback match ID
            import uuid
            match.id = str(uuid.uuid4())
            logger.info(f"Using fallback match ID: {match.id}")

        try:
            doc_ref = collection.document(match.id)
            match_data = match.dict()
            match_data["lastSeen"] = {
                payload.playerName: datetime.now(timezone.utc)
            }
            doc_ref.set(match_data)
            logger.info(
                f"Match saved to database: {match.id}",
                extra={"match_id": match.id, "player_name": payload.playerName}
            )
        except Exception as e:
            logger.error(
                f"Failed to save match to database: {str(e)}",
                extra={
                    "endpoint": "create_match",
                    "match_id": match.id,
                    "error": str(e),
                },
                exc_info=True
            )
            raise HTTPException(
                status_code=500,
                detail=f"Failed to save match: {str(e)}"
            )

        response = {
            "matchID": match.id,
            "owner": match.host,
            "numPlayers": match.maxPlayers,
            "isPrivate": match.isPrivate,
            "playerCredentials": player_credentials,
        }
        
        logger.info(
            f"Match created successfully: {match.id}",
            extra={"match_id": match.id, "owner": match.host}
        )
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Unexpected error in create_match: {str(e)}",
            extra={
                "endpoint": "create_match",
                "error_type": type(e).__name__,
                "error": str(e),
            },
            exc_info=True
        )
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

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
    logger.info(
        f"Listing public matches: page={page}, pageSize={pageSize}",
        extra={"endpoint": "list_public_matches", "page": page, "page_size": pageSize}
    )
    
    try:
        offset = (page - 1) * pageSize

        query = (
            collection.where("isPrivate", "==", False)
            .order_by("createdAt", direction=Query.DESCENDING)
            .offset(offset)
            .limit(pageSize)
        )

        docs = query.stream()
        items: list[Match] = []

        for doc in docs:
            try:
                data = doc.to_dict()
                data["id"] = data.get("id") or doc.id
                items.append(Match(**data))
            except Exception as e:
                logger.warning(
                    f"Failed to parse match document {doc.id}: {str(e)}",
                    extra={"doc_id": doc.id, "error": str(e)},
                    exc_info=True
                )
                continue

        has_more = len(items) == pageSize

        logger.info(
            f"Found {len(items)} public matches (page {page})",
            extra={"count": len(items), "has_more": has_more}
        )

        return {
            "page": page,
            "pageSize": pageSize,
            "hasMore": has_more,
            "items": items,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error listing public matches: {str(e)}",
            extra={
                "endpoint": "list_public_matches",
                "page": page,
                "page_size": pageSize,
                "error": str(e),
            },
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{matchID}")
async def get_match(matchID: str):
    logger.info(
        f"Getting match details: {matchID}",
        extra={"endpoint": "get_match", "match_id": matchID}
    )
    
    try:
        doc = collection.document(matchID).get()
        if not doc.exists:
            logger.info(f"Match not found: {matchID}")
            return {"exists": False}

        data = doc.to_dict()
        players = data.get("players", [])
        max_players = data.get("maxPlayers", len(players))

        logger.info(
            f"Match found: {matchID} ({len(players)}/{max_players} players)",
            extra={"match_id": matchID, "current_players": len(players), "max_players": max_players}
        )

        return {
            "exists": True,
            "isPrivate": data.get("isPrivate", False),
            "numPlayers": max_players,
            "currentPlayers": len(players),
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error getting match {matchID}: {str(e)}",
            extra={
                "endpoint": "get_match",
                "match_id": matchID,
                "error": str(e),
            },
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/join")
async def join_match(payload: MatchJoinRequest):
    logger.info(
        f"Player joining match: playerName={payload.playerName}, matchID={payload.matchID}",
        extra={
            "endpoint": "join_match",
            "player_name": payload.playerName,
            "match_id": payload.matchID,
        }
    )
    
    try:
        doc_ref = collection.document(payload.matchID)
        doc = doc_ref.get()

        if not doc.exists:
            logger.warning(f"Join failed: match not found: {payload.matchID}")
            raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

        data = doc.to_dict()
        players = data.get("players", [])
        max_players = data.get("maxPlayers", len(players))
        is_private = data.get("isPrivate", False)

        # Check password for private matches
        if is_private:
            stored_hash = data.get("passwordHash")
            if not stored_hash:
                logger.error(f"Match {payload.matchID} is private but has no password hash")
                raise HTTPException(status_code=500, detail="MATCH_MISCONFIGURED")

            if not payload.password or not verify_password(payload.password, stored_hash):
                logger.warning(
                    f"Join failed: wrong password for match {payload.matchID}",
                    extra={"match_id": payload.matchID, "player_name": payload.playerName}
                )
                raise HTTPException(status_code=401, detail="WRONG_PASSWORD")

        # Check if player name already taken
        if payload.playerName in players:
            logger.warning(
                f"Join failed: player name already taken in match {payload.matchID}",
                extra={"match_id": payload.matchID, "player_name": payload.playerName}
            )
            raise HTTPException(status_code=409, detail="NAME_TAKEN")

        # Check if match is full
        if len(players) >= max_players:
            logger.warning(
                f"Join failed: match {payload.matchID} is full ({len(players)}/{max_players})",
                extra={"match_id": payload.matchID, "current_players": len(players), "max_players": max_players}
            )
            raise HTTPException(status_code=409, detail="MATCH_FULL")

        # Add player to match
        player_credentials = None
        players.append(payload.playerName)
        player_id = str(len(players) - 1)

        # Join the player on boardgame.io server
        try:
            logger.info(f"Joining player to boardgame.io match: {payload.matchID}, playerID={player_id}")
            join_result = await join_boardgameio_match(payload.matchID, payload.playerName, player_id)
            player_credentials = join_result.get("playerCredentials")
            logger.info(f"Player successfully joined boardgame.io match")
        except Exception as e:
            logger.warning(
                f"Boardgame.io join failed (continuing anyway): {str(e)}",
                extra={
                    "match_id": payload.matchID,
                    "player_name": payload.playerName,
                    "error": str(e),
                },
                exc_info=True
            )

        try:
            last_seen = data.get("lastSeen") or {}
            last_seen[payload.playerName] = datetime.now(timezone.utc)

            doc_ref.update(
                {
                    "players": players,
                    "lastSeen": last_seen,
                    "updatedAt": datetime.now(timezone.utc),
                }
            )
            logger.info(
                f"Player {payload.playerName} joined match {payload.matchID}",
                extra={
                    "match_id": payload.matchID,
                    "player_name": payload.playerName,
                    "total_players": len(players),
                }
            )
        except Exception as e:
            logger.error(
                f"Failed to update match after join: {str(e)}",
                extra={
                    "match_id": payload.matchID,
                    "player_name": payload.playerName,
                    "error": str(e),
                },
                exc_info=True
            )
            raise HTTPException(
                status_code=500,
                detail=f"Failed to update match: {str(e)}"
            )

        data["players"] = players

        return {
            "success": True,
            "matchID": data.get("id", payload.matchID),
            "playerName": payload.playerName,
            "players": players,
            "numPlayers": max_players,
            "playerCredentials": player_credentials,
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Unexpected error in join_match: {str(e)}",
            extra={
                "endpoint": "join_match",
                "match_id": payload.matchID,
                "player_name": payload.playerName,
                "error": str(e),
            },
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{matchID}/status")
async def get_match_status(matchID: str):
    logger.info(
        f"Getting match status: {matchID}",
        extra={"endpoint": "get_match_status", "match_id": matchID}
    )
    
    try:
        doc = collection.document(matchID).get()
        if not doc.exists:
            logger.warning(f"Match status requested but not found: {matchID}")
            raise HTTPException(status_code=404, detail="Match not found")

        data = doc.to_dict()
        players = data.get("players", [])
        max_players = data.get("maxPlayers", len(players))
        all_players_joined = len(players) >= max_players

        logger.info(
            f"Match status retrieved: {matchID} ({len(players)}/{max_players} players)",
            extra={"match_id": matchID, "current_players": len(players), "all_joined": all_players_joined}
        )

        return {
            "matchID": data.get("id", matchID),
            "owner": data.get("host"),
            "players": players,
            "numPlayers": max_players,
            "allPlayersJoined": all_players_joined,
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Error getting match status {matchID}: {str(e)}",
            extra={"endpoint": "get_match_status", "match_id": matchID, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{matchID}/start")
async def start_match(matchID: str, payload: MatchStartRequest):
    logger.info(
        f"Starting match: {matchID}, initiator={payload.initiator}",
        extra={"endpoint": "start_match", "match_id": matchID, "initiator": payload.initiator}
    )
    
    try:
        doc_ref = collection.document(matchID)
        doc = doc_ref.get()

        if not doc.exists:
            logger.warning(f"Start failed: match not found: {matchID}")
            raise HTTPException(status_code=404, detail="Match not found")

        data = doc.to_dict()
        host = data.get("host")

        # Only host/owner can start
        if payload.initiator != host:
            logger.warning(
                f"Start failed: {payload.initiator} is not the owner of match {matchID} (owner: {host})",
                extra={"match_id": matchID, "initiator": payload.initiator, "owner": host}
            )
            raise HTTPException(status_code=403, detail="Only owner can start the match")

        try:
            doc_ref.update(
                {
                    "status": "Started",
                    "updatedAt": datetime.now(timezone.utc),
                }
            )
            logger.info(f"Match {matchID} started successfully by {payload.initiator}")
        except Exception as e:
            logger.error(
                f"Failed to update match status: {str(e)}",
                extra={"match_id": matchID, "error": str(e)},
                exc_info=True
            )
            raise HTTPException(status_code=500, detail=f"Failed to start match: {str(e)}")

        return {"started": True}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Unexpected error starting match {matchID}: {str(e)}",
            extra={"endpoint": "start_match", "match_id": matchID, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/cleanup")
async def cleanup_matches():
    """
    Usuwa:
    - mecze starsze niż 1 dzień (po updatedAt)
    - mecze puste (brak graczy w lobby)
    """
    logger.info("Starting match cleanup", extra={"endpoint": "cleanup_matches"})
    
    try:
        now = datetime.now(timezone.utc)
        cutoff = now - timedelta(days=1)
        deleted_ids = set()

        # 1) Mecze starsze niż 1 dzień
        try:
            stale_query = collection.where("updatedAt", "<", cutoff)
            stale_docs = list(stale_query.stream())
            for doc in stale_docs:
                doc.reference.delete()
                deleted_ids.add(doc.id)
            logger.info(f"Deleted {len(deleted_ids)} stale matches")
        except Exception as e:
            logger.error(f"Error cleaning stale matches: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail=f"Error cleaning stale matches: {e}")

        # 2) Mecze puste (brak graczy lub pusta lista)
        try:
            all_docs = collection.stream()
            empty_docs = []
            for doc in all_docs:
                if doc.id in deleted_ids:
                    continue
                data = doc.to_dict() or {}
                players = data.get("players", [])
                if not players or len(players) == 0:
                    empty_docs.append(doc)

            for doc in empty_docs:
                doc.reference.delete()
                deleted_ids.add(doc.id)
            logger.info(f"Deleted {len(empty_docs)} empty matches")
        except Exception as e:
            logger.error(f"Error cleaning empty matches: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail=f"Error cleaning empty matches: {e}")

        logger.info(
            f"Cleanup complete: {len(deleted_ids)} matches deleted",
            extra={"deleted_count": len(deleted_ids)}
        )

        return {
            "deletedCount": len(deleted_ids),
            "deletedIDs": list(deleted_ids),
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in cleanup: {str(e)}", extra={"endpoint": "cleanup_matches"}, exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/leave")
async def leave_match(payload: MatchLeaveRequest):
    """
    Usuwa gracza z lobby (Firestore) i wypina go z boardgame.io.
    Usuwa całe lobby, jeśli po wyjściu nie ma już żadnych graczy.
    """
    logger.info(
        f"Player leaving match: {payload.playerName} from {payload.matchID}",
        extra={"endpoint": "leave_match", "player_name": payload.playerName, "match_id": payload.matchID}
    )
    
    try:
        doc_ref = collection.document(payload.matchID)
        doc = doc_ref.get()

        if not doc.exists:
            logger.warning(f"Leave failed: match not found: {payload.matchID}")
            raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

        data = doc.to_dict() or {}
        players = data.get("players", [])

        if payload.playerName not in players:
            logger.warning(
                f"Leave failed: player {payload.playerName} not in match {payload.matchID}",
                extra={"player_name": payload.playerName, "match_id": payload.matchID}
            )
            raise HTTPException(status_code=404, detail="PLAYER_NOT_IN_MATCH")

        players = [p for p in players if p != payload.playerName]

        # If lobby empty, delete the document
        if len(players) == 0:
            try:
                doc_ref.delete()
                logger.info(f"Match {payload.matchID} deleted (no players left)")
                return {
                    "success": True,
                    "matchID": payload.matchID,
                    "playerName": payload.playerName,
                    "deleted": True,
                    "players": [],
                }
            except Exception as e:
                logger.error(f"Failed to delete empty match: {str(e)}", exc_info=True)
                raise HTTPException(status_code=500, detail=str(e))

        # Otherwise update
        try:
            doc_ref.update(
                {
                    "players": players,
                    "updatedAt": datetime.now(timezone.utc),
                }
            )
            logger.info(
                f"Player {payload.playerName} left match {payload.matchID} ({len(players)} players remaining)",
                extra={"remaining_players": len(players)}
            )
        except Exception as e:
            logger.error(f"Failed to update match after leave: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail=str(e))

        return {
            "success": True,
            "matchID": payload.matchID,
            "playerName": payload.playerName,
            "deleted": False,
            "players": players,
            "numPlayers": data.get("maxPlayers", len(players)),
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Unexpected error in leave_match: {str(e)}",
            extra={"endpoint": "leave_match", "match_id": payload.matchID, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{matchID}/heartbeat")
async def match_heartbeat(matchID: str, payload: MatchHeartbeatRequest):
    logger.debug(
        f"Heartbeat from {payload.playerName} for match {matchID}",
        extra={"endpoint": "match_heartbeat", "match_id": matchID, "player_name": payload.playerName}
    )
    
    try:
        doc_ref = collection.document(matchID)
        doc = doc_ref.get()

        if not doc.exists:
            logger.warning(f"Heartbeat failed: match not found: {matchID}")
            raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

        data = doc.to_dict() or {}
        players: list[str] = data.get("players", [])
        max_players = data.get("maxPlayers", len(players))
        host = data.get("host")

        if payload.playerName not in players:
            logger.warning(
                f"Heartbeat failed: player {payload.playerName} not in match {matchID}",
                extra={"player_name": payload.playerName, "match_id": matchID}
            )
            raise HTTPException(status_code=404, detail="PLAYER_NOT_IN_MATCH")

        now = datetime.now(timezone.utc)
        last_seen = data.get("lastSeen") or {}
        last_seen[payload.playerName] = now

        # Calculate active players (not older than 30s)
        cutoff = now - HEARTBEAT_TIMEOUT
        active_players: list[str] = []

        for p in players:
            ts = last_seen.get(p)
            if isinstance(ts, datetime) and ts >= cutoff:
                active_players.append(p)
            elif ts is None:
                active_players.append(p)
            else:
                last_seen.pop(p, None)

        if host not in active_players:
            logger.warning(f"Match {matchID} deleted (host {host} inactive)")
            doc_ref.delete()
            raise HTTPException(status_code=404, detail="MATCH_NOT_FOUND")

        try:
            doc_ref.update(
                {
                    "players": active_players,
                    "lastSeen": last_seen,
                    "updatedAt": now,
                }
            )
        except Exception as e:
            logger.error(f"Failed to update heartbeat: {str(e)}", exc_info=True)
            raise HTTPException(status_code=500, detail=str(e))

        all_players_joined = len(active_players) >= max_players

        return {
            "matchID": data.get("id", matchID),
            "owner": host,
            "players": active_players,
            "numPlayers": max_players,
            "allPlayersJoined": all_players_joined,
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(
            f"Unexpected error in heartbeat: {str(e)}",
            extra={"endpoint": "match_heartbeat", "match_id": matchID, "error": str(e)},
            exc_info=True
        )
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/_wipe_all")
async def wipe_all_matches(secret: str):
    """
    TEST ONLY — Usuwa WSZYSTKIE mecze z bazy danych.
    Wymaga podania sekretu, aby nikt przypadkiem nie wyczyścił bazy.
    """
    logger.warning("WIPE_ALL endpoint called", extra={"endpoint": "wipe_all_matches"})
    
    TEST_SECRET = "DELETE_EVERYTHING"  # możesz ustawić w env

    if secret != TEST_SECRET:
        logger.warning("WIPE_ALL failed: invalid secret")
        raise HTTPException(status_code=403, detail="Forbidden")

    try:
        logger.warning("WIPING ALL MATCHES - THIS IS IRREVERSIBLE!")
        docs = collection.stream()
        deleted = 0

        for doc in docs:
            doc.reference.delete()
            deleted += 1

        logger.warning(f"WIPE_ALL complete: {deleted} matches deleted", extra={"deleted_count": deleted})

        return {
            "success": True,
            "deletedCount": deleted
        }

    except Exception as e:
        logger.error(f"Error wiping DB: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error wiping DB: {e}")