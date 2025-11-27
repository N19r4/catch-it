# app/main.py
from fastapi import FastAPI
import sys
print(sys.path)
from app.routes import lobby_routes
from app.routes.match_routes import router as match_router


app = FastAPI(title="Boardgame Lobby API")

app.include_router(lobby_routes.router, prefix="/api/lobbies", tags=["Lobbies"])
app.include_router(match_router)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Boardgame Lobby API running"}