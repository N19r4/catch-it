from pydantic import BaseModel, field_validator, constr, conint
from typing import Optional
from datetime import datetime

class Match(BaseModel):
    id: str
    name: str
    host: str
    players: list[str]
    maxPlayers: int
    isPrivate: bool
    passwordHash: Optional[str] = None  # <- zamiast password
    status: str
    createdAt: datetime
    updatedAt: datetime

class MatchCreateRequest(BaseModel):
    playerName: constr(min_length=1, max_length=32)   # type: ignore
    numPlayers: conint(ge=2, le=10)                   # type: ignore
    isPrivate: bool = False
    password: Optional[constr(min_length=4, max_length=64)] = None  # type: ignore
    roomName: Optional[constr(min_length=1, max_length=64)] = None  # type: ignore


class MatchJoinRequest(BaseModel):
    matchID: str
    playerName: str
    password: Optional[str] = None


class MatchStartRequest(BaseModel):
    initiator: str