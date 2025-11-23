# app/models/lobby_model.py
from pydantic import BaseModel, Field
from typing import List, Literal, Optional
from datetime import datetime
import uuid


class Lobby(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    host: str
    players: List[str] = []
    maxPlayers: int = 4
    isPrivate: bool = False
    password: Optional[str] = None  # przechowujemy tylko po stronie backendu
    status: Literal["Waiting", "Started", "Ended"] = "Waiting"
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)


class LobbyUpdate(BaseModel):
    name: Optional[str] = None
    players: Optional[List[str]] = None
    maxPlayers: Optional[int] = None
    isPrivate: Optional[bool] = None
    password: Optional[str] = None
    status: Optional[Literal["Waiting", "Started", "Ended"]] = None