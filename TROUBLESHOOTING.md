# Troubleshooting Guide

## CORS Errors / Backend Not Responding

### Issue: `Access to fetch blocked by CORS policy` or `ERR_FAILED`

**Solution:**
1. Make sure the backend is running on port 8001:
   ```bash
   npm run start:backend
   # OR
   cd backend && bash start_backend.sh
   ```

2. Verify the backend is responding:
   ```bash
   curl http://localhost:8001/
   # Should return: {"status":"ok","message":"Boardgame Lobby API running"}
   ```

3. If the backend crashes on startup, check:
   - Firebase credentials exist: `backend/config/firebase-key.json`
   - Virtual environment is set up: `cd backend && bash setup_venv.sh`
   - All dependencies installed: `npm run install:all`

### Issue: 500 Internal Server Error when creating matches

**Possible causes:**
1. **Game server not running**: The backend tries to create matches on the boardgame.io game server. If it's not running, the request will fail.

   **Solution:** Make sure the game server is running:
   ```bash
   npm run start:server
   # Should show: "Server running on port 8000"
   ```

2. **Backend can't connect to game server**: Check `BOARDGAMEIO_SERVER_URL` environment variable or ensure game server is on `http://localhost:8000`

3. **Firebase connection issues**: Check that `backend/config/firebase-key.json` exists and is valid

### Quick Fix: Run Everything Together

The easiest way to avoid these issues is to use the dev script that runs all services:

```bash
npm run dev
```

This starts:
- Frontend on `http://localhost:3000`
- Game Server on `http://localhost:8000`  
- Backend on `http://localhost:8001`

**Note:** Make sure you've run `npm run install:all` first to install all dependencies.

## Common Startup Issues

### Python Virtual Environment Issues

If you get Python errors when starting the backend:

```bash
cd backend
bash setup_venv.sh
```

This creates and configures the virtual environment automatically.

### Port Already in Use

If you see "port already in use" errors:

1. Find the process:
   ```bash
   lsof -i :8001  # Backend
   lsof -i :8000  # Game server
   lsof -i :3000  # Frontend
   ```

2. Kill the process:
   ```bash
   kill -9 <PID>
   ```

### Module Not Found Errors

If you see "Cannot find module" errors:

1. **Game server**: The game.js path was fixed. Make sure `server/server.js` uses `../src/game/game.js`

2. **Backend**: Make sure you're using the virtual environment:
   ```bash
   cd backend
   source venv/bin/activate
   python3 -m uvicorn app.main:app --reload
   ```

## Testing the Services Individually

### Test Backend
```bash
# Start backend
npm run start:backend

# In another terminal, test it:
curl http://localhost:8001/
curl -X POST http://localhost:8001/games/catch-it/matches/create \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Test","numPlayers":2}'
```

### Test Game Server
```bash
# Start game server
npm run start:server

# Should see: "Server running on port 8000"
# Test with curl:
curl http://localhost:8000/
```

### Test Frontend
```bash
# Start frontend
npm start

# Open browser to http://localhost:3000
```

## Environment Variables

### Backend (.env in backend/ directory, optional)
```
FIREBASE_CREDENTIALS=config/firebase-key.json
FIREBASE_PROJECT_ID=websockets-d351a
BOARDGAMEIO_SERVER_URL=http://localhost:8000
ENABLE_BOARDGAMEIO=true
```

### Frontend (for production builds)
Set these before `npm run build`:
```bash
REACT_APP_API_URL=http://localhost:8001
REACT_APP_GAME_SERVER_URL=http://localhost:8000
```

## Still Having Issues?

1. Check all services are running: `ps aux | grep -E "(node|uvicorn|react-scripts)"`
2. Check logs in each terminal window where services are running
3. Verify ports are correct (3000, 8000, 8001)
4. Make sure all dependencies are installed: `npm run install:all`
5. Clear browser cache and hard refresh (Cmd+Shift+R on Mac)



