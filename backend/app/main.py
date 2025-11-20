# app/main.py
from fastapi import FastAPI
from app.routes import lobby_routes

app = FastAPI(title="Boardgame Lobby API")

app.include_router(lobby_routes.router, prefix="/api/lobbies", tags=["Lobbies"])

@app.get("/")
async def root():
    return {"status": "ok", "message": "Boardgame Lobby API running"}