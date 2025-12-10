# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sys
print(sys.path)
import sys
print(sys.path)
from app.routes import lobby_routes
from app.routes.match_routes import router as match_router

from starlette.middleware.cors import CORSMiddleware


app = FastAPI(title="Boardgame Lobby API")

origins = [
    "http://localhost:3000",
    "https://catch-it-f025f.web.app/"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],   # ważne, żeby OPTIONS też był
    allow_headers=["*"],   # na początek możesz dać *, potem ewentualnie zawęzić
)

app.include_router(lobby_routes.router, prefix="/api/lobbies", tags=["Lobbies"])
app.include_router(match_router)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Boardgame Lobby API running"}