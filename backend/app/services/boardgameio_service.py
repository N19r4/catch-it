"""
Service for communicating with boardgame.io server API
"""
import httpx
import os
from typing import Optional

ENABLE_BOARDGAMEIO_INTEGRATION = os.getenv("ENABLE_BOARDGAMEIO", "true").lower() == "true"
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
        print("Boardgame.io integration disabled - skipping match creation")
        return {"matchID": match_id}
    
    url = f"{BOARDGAMEIO_SERVER}/games/{GAME_NAME}/create"
    
    payload = {
        "numPlayers": num_players,
    }
    
    if match_id:
        payload["matchID"] = match_id
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            result = response.json()
            print(f"Match created successfully: {result}")
            return result
    except httpx.HTTPError as e:
        print(f"Error creating boardgame.io match: {e}")
        raise Exception(f"Failed to create match on boardgame.io server: {e}")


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
        print(f"Boardgame.io integration disabled - skipping join for player {player_id}")
        return {"playerCredentials": "local"}
    
    url = f"{BOARDGAMEIO_SERVER}/games/{GAME_NAME}/{match_id}/join"
    
    payload = {
        "playerID": player_id,
        "playerName": player_name,
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            result = response.json()
            print(f"Player joined successfully: {result}")
            return result
    except httpx.HTTPError as e:
        print(f"ERROR joining boardgame.io match: {e}")
        raise Exception(f"Failed to join match on boardgame.io server: {e}")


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
        async with httpx.AsyncClient() as client:
            response = await client.get(url)
            if response.status_code == 404:
                return None
            response.raise_for_status()
            return response.json()
    except httpx.HTTPError as e:
        print(f"Error getting boardgame.io match: {e}")
        return None
