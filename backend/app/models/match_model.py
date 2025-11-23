from pydantic import BaseModel
from typing import Optional


class MatchCreateRequest(BaseModel):
    playerName: str
    numPlayers: int
    isPrivate: bool = False
    password: Optional[str] = None
    roomName: Optional[str] = None  # opcjonalnie, jeśli front kiedyś zacznie to wysyłać


class MatchJoinRequest(BaseModel):
    matchID: str
    playerName: str
    password: Optional[str] = None


class MatchStartRequest(BaseModel):
    initiator: str