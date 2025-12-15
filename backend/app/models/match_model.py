from pydantic import BaseModel, field_validator, constr, conint, Field
import uuid
from typing import Optional
from datetime import datetime

class Match(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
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
    password: Optional[str] = None
    roomName: Optional[constr(min_length=1, max_length=64)] = None  # type: ignore

    @field_validator("password")
    @classmethod
    def validate_password(cls, v, info):
        is_private = info.data.get("isPrivate", False)

        # publiczny mecz – hasło ignorujemy całkowicie
        if not is_private:
            return None

        # prywatny – hasło wymagane i z odpowiednią długością
        if v is None:
            raise ValueError("Password required for private match")
        if not (4 <= len(v) <= 64):
            raise ValueError("Password length must be between 4 and 64 characters")

        return v


class MatchJoinRequest(BaseModel):
    matchID: str
    playerName: str
    password: Optional[str] = None


class MatchStartRequest(BaseModel):
    initiator: str

class MatchLeaveRequest(BaseModel):
    matchID: str
    playerName: str

class MatchHeartbeatRequest(BaseModel):
    playerName: str