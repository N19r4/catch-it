"""
Service for communicating with boardgame.io server API
"""
import httpx
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)

ENABLE_BOARDGAMEIO_INTEGRATION = os.getenv("ENABLE_BOARDGAMEIO", "true").lower() == "true"
# Use localhost for local dev, or set BOARDGAMEIO_SERVER_URL env var for production
BOARDGAMEIO_SERVER = os.getenv("BOARDGAMEIO_SERVER_URL", "http://localhost:8000")
GAME_NAME = "catch-it"

async def create_boardgameio_match(num_players: int, match_id: Optional[str] = None) -> dict:
    """
    Create a match on the boardgame.io server
    
    Args:
        num_players: Number of players for the match
        match_id: Optional custom match ID to use
        
    Returns:
        dict with matchID from boardgame.io server
    """
    if not ENABLE_BOARDGAMEIO_INTEGRATION:
        logger.info("Boardgame.io integration disabled - skipping match creation", extra={"match_id": match_id})
        return {"matchID": match_id}
    
    url = f"{BOARDGAMEIO_SERVER}/games/{GAME_NAME}/create"
    
    payload = {
        "numPlayers": num_players,
    }
    
    if match_id:
        payload["matchID"] = match_id
    
    try:
        logger.info(f"Creating boardgame.io match: {url}", extra={"match_id": match_id, "num_players": num_players})
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=10.0)
            response.raise_for_status()
            result = response.json()
            logger.info(f"Match created successfully on boardgame.io server: {result}")
            return result
    except httpx.HTTPError as e:
        logger.error(f"Error creating boardgame.io match: {e}", exc_info=True, extra={"url": url, "match_id": match_id})
        raise Exception(f"Failed to create match on boardgame.io server: {e}")
    except httpx.TimeoutException as e:
        logger.error(f"Timeout creating boardgame.io match: {e}", extra={"url": url, "match_id": match_id})
        raise Exception(f"Timeout creating match on boardgame.io server: {e}")


async def join_boardgameio_match(match_id: str, player_name: str, player_id: str) -> dict:
    """
    Join a player to a boardgame.io match
    
    Args:
        match_id: The match ID
        player_name: Name of the player
        player_id: Player ID (seat number as string, e.g., "0", "1")
        
    Returns:
        dict with playerCredentials
    """
    if not ENABLE_BOARDGAMEIO_INTEGRATION:
        logger.info(f"Boardgame.io integration disabled - skipping join for player {player_id}", extra={"match_id": match_id, "player_id": player_id})
        return {"playerCredentials": "local"}
    
    url = f"{BOARDGAMEIO_SERVER}/games/{GAME_NAME}/{match_id}/join"
    
    payload = {
        "playerID": player_id,
        "playerName": player_name,
    }
    
    try:
        logger.info(f"Joining boardgame.io match: {url}", extra={"match_id": match_id, "player_id": player_id, "player_name": player_name})
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=10.0)
            response.raise_for_status()
            result = response.json()
            logger.info(f"Player joined successfully on boardgame.io server: {result}")
            return result
    except httpx.HTTPError as e:
        logger.error(f"Error joining boardgame.io match: {e}", exc_info=True, extra={"url": url, "match_id": match_id, "player_id": player_id})
        raise Exception(f"Failed to join match on boardgame.io server: {e}")
    except httpx.TimeoutException as e:
        logger.error(f"Timeout joining boardgame.io match: {e}", extra={"url": url, "match_id": match_id, "player_id": player_id})
        raise Exception(f"Timeout joining match on boardgame.io server: {e}")


async def get_boardgameio_match(match_id: str) -> Optional[dict]:
    """
    Get match details from boardgame.io server
    
    Args:
        match_id: The match ID
        
    Returns:
        Match data or None if not found
    """
    url = f"{BOARDGAMEIO_SERVER}/games/{GAME_NAME}/{match_id}"
    
    try:
        logger.debug(f"Getting boardgame.io match: {url}", extra={"match_id": match_id})
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10.0)
            if response.status_code == 404:
                logger.debug(f"Match not found on boardgame.io server: {match_id}")
                return None
            response.raise_for_status()
            result = response.json()
            logger.debug(f"Match retrieved from boardgame.io server: {match_id}")
            return result
    except httpx.HTTPError as e:
        logger.warning(f"Error getting boardgame.io match: {e}", extra={"match_id": match_id, "url": url})
        return None
    except httpx.TimeoutException as e:
        logger.warning(f"Timeout getting boardgame.io match: {e}", extra={"match_id": match_id, "url": url})
        return None