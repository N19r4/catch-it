# app/main.py
from fastapi import FastAPI
import sys
print(sys.path)
from app.routes import lobby_routes
from app.routes.match_routes import router as match_router
from starlette.middleware.cors import CORSMiddleware


app = FastAPI(title="Boardgame Lobby API")

app.include_router(lobby_routes.router, prefix="/api/lobbies", tags=["Lobbies"])
app.include_router(match_router)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Boardgame Lobby API running"}

origins = [
    "https://catch-it-f025f.web.app",
    # lub "*" je�li chcesz zezwoli� wszystkim (niezalecane w prod)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # GET, POST, OPTIONS itd.
    allow_headers=["*"],  # Content-Type, Authorization itd.
)