# Catch-It Multiplayer Game - Deployment Analysis

## Project Summary

**Catch-It** is a web-based multiplayer card game built with a microservices architecture, hosted on Google Cloud Platform (GCP). The game uses boardgame.io for real-time game state management and WebSocket communication.

---

## Technology Stack

### Frontend
- **Framework**: React 19.2.0 with Create React App
- **UI Library**: PrimeReact 10.9.7
- **Routing**: React Router DOM 7.9.5
- **Game Client**: boardgame.io 0.50.2 (React client)
- **Hosting**: Firebase Hosting (`catch-it-f025f.web.app`)

### Backend Services

#### 1. Python FastAPI Backend (Lobby & Match Management)
- **Framework**: FastAPI 0.115.0
- **Server**: Uvicorn 0.30.0
- **Database**: Google Cloud Firestore (via firebase-admin)
- **Security**: bcrypt for password hashing
- **HTTP Client**: httpx for inter-service communication
- **Hosting**: GCP Cloud Run (`catchit-backend-517247682734.europe-central2.run.app`)
- **Port**: 8080 (Cloud Run), 8001 (local development)
- **Functionality**:
  - Lobby creation, joining, and management
  - Match creation and player management
  - Password-protected private games
  - Integration with boardgame.io server for match creation

#### 2. Node.js Game Server (Real-time Game Play)
- **Framework**: boardgame.io Server 0.50.2
- **Runtime**: Node.js 18
- **Hosting**: GCP Cloud Run (`catchit-server-517247682734.europe-central2.run.app`)
- **Port**: 8080 (Cloud Run), 8000 (local development)
- **Functionality**:
  - Real-time WebSocket connections for game state synchronization
  - Game logic execution (moves, state updates)
  - Player authentication via credentials

### Infrastructure
- **Cloud Provider**: Google Cloud Platform (GCP)
- **Frontend Hosting**: Firebase Hosting
- **Backend Hosting**: Cloud Run (2 services: Python backend + Node.js game server)
- **Region**: europe-central2
- **Database**: Cloud Firestore

---

## Architecture Overview

```
┌─────────────────┐
│   React App     │ (Firebase Hosting)
│  localhost:3000 │  https://catch-it-f025f.web.app
└────────┬────────┘
         │
         ├──────────────────┬──────────────────┐
         │                  │                  │
         ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Python Backend │ │  Game Server    │ │   Firestore     │
│  localhost:8001 │ │  localhost:8000 │ │   (GCP)         │
│  Cloud Run      │ │  Cloud Run      │ │                 │
└────────┬────────┘ └────────┬────────┘ └─────────────────┘
         │                   │
         └───────────────────┘
                  │
         (HTTP API for match creation/joining)
```

### Data Flow

1. **Lobby Creation/Joining**:
   - Frontend → Python Backend (REST API)
   - Python Backend → Firestore (persist lobby/match data)
   - Python Backend → Game Server (create boardgame.io match via HTTP)

2. **Game Play**:
   - Frontend → Game Server (WebSocket via boardgame.io client)
   - Game Server maintains game state and synchronizes across players

---

## Critical Deployment Issues Found

### 🔴 **Issue #1: Hardcoded Localhost in GamePage.jsx** (FIXED)

**Problem**: The SocketIO client in `GamePage.jsx` was hardcoded to connect to `http://localhost:8000`, which only works locally.

```javascript
// BEFORE (BROKEN IN PRODUCTION):
multiplayer: SocketIO({ server: "http://localhost:8000" })
```

**Solution**: Now uses `gameServerURL` from `gameApi.js`, which respects environment variables:
- Production: `https://catchit-server-517247682734.europe-central2.run.app`
- Local: `http://localhost:8000`

```javascript
// AFTER (WORKS EVERYWHERE):
import { gameServerURL } from "../api/gameApi";
multiplayer: SocketIO({ server: gameServerURL })
```

### 🔴 **Issue #2: Hardcoded Production URLs in gameApi.js** (FIXED)

**Problem**: API URLs were hardcoded to production endpoints, making local development impossible without manual changes.

**Solution**: Added environment variable support:
- Uses `REACT_APP_API_URL` and `REACT_APP_GAME_SERVER_URL` if set
- Falls back to localhost URLs for development
- Production builds can set these via build-time environment variables

### ⚠️ **Issue #3: Backend Environment Variable Configuration**

**Problem**: The Python backend uses `BOARDGAMEIO_SERVER_URL` environment variable (defaults to `http://localhost:8000`), which needs to be configured in Cloud Run for production.

**Solution Required**: Set the following environment variable in GCP Cloud Run for the Python backend service:
```
BOARDGAMEIO_SERVER_URL=https://catchit-server-517247682734.europe-central2.run.app
```

### ⚠️ **Issue #4: CORS Configuration**

**Current Status**: CORS is configured in both services:
- Python Backend: Allows `https://catch-it-f025f.web.app` and `http://localhost:3000`
- Game Server: Allows `https://catch-it-f025f.web.app` and `http://localhost:3000`

**Verification Needed**: Ensure both services have the correct production frontend URL in their CORS allowed origins.

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.11+
- npm or yarn
- Firebase Admin SDK key file (`backend/config/firebase-key.json`)

### Quick Start (One Command)

```bash
npm run dev
```

This command runs all three services concurrently:
- Frontend React app on `http://localhost:3000`
- Game Server (Node.js) on `http://localhost:8000`
- Python Backend on `http://localhost:8001`

### Manual Setup (if needed)

1. **Install dependencies**:
   ```bash
   npm run install:all
   # Or manually:
   npm install
   cd server && npm install && cd ..
   cd backend && pip install -r requirements.txt && cd ..
   ```

2. **Configure environment variables** (optional, for production-like testing):
   Create `.env` file in root:
   ```
   REACT_APP_API_URL=http://localhost:8001
   REACT_APP_GAME_SERVER_URL=http://localhost:8000
   ```

3. **Start services individually**:
   ```bash
   # Terminal 1: Frontend
   npm start

   # Terminal 2: Game Server
   npm run start:server

   # Terminal 3: Python Backend
   npm run start:backend
   ```

---

## Production Deployment Checklist

### Frontend (Firebase Hosting)
- [x] Build production bundle: `npm run build`
- [x] Deploy via Firebase CLI: `firebase deploy --only hosting`
- [x] Set build-time environment variables if needed (requires build script modification)

### Python Backend (Cloud Run)
- [ ] Ensure `BOARDGAMEIO_SERVER_URL` environment variable is set in Cloud Run
- [ ] Verify CORS allows production frontend URL
- [ ] Ensure Firebase Admin SDK key is accessible
- [ ] Test health endpoint: `GET /`
- [ ] Verify Cloud Run service is accessible

### Game Server (Cloud Run)
- [ ] Verify CORS allows production frontend URL
- [ ] Test server is accessible
- [ ] Verify WebSocket connections work (not just HTTP)

### Testing
- [ ] Test full flow: Create lobby → Join → Start game → Play
- [ ] Test with multiple players
- [ ] Test private games with passwords
- [ ] Verify WebSocket reconnection works
- [ ] Test on mobile devices

---

## Configuration Files

### Environment Variables Needed

#### Frontend Build (set during `npm run build`):
```bash
REACT_APP_API_URL=https://catchit-backend-517247682734.europe-central2.run.app
REACT_APP_GAME_SERVER_URL=https://catchit-server-517247682734.europe-central2.run.app
```

#### Python Backend (Cloud Run):
```bash
BOARDGAMEIO_SERVER_URL=https://catchit-server-517247682734.europe-central2.run.app
# Firebase credentials are loaded from config/firebase-key.json or GOOGLE_APPLICATION_CREDENTIALS
```

#### Game Server (Cloud Run):
```bash
PORT=8080  # Automatically set by Cloud Run
```

---

## Troubleshooting

### Game doesn't connect after deployment
1. Check browser console for WebSocket connection errors
2. Verify `gameServerURL` is not localhost in production build
3. Check CORS configuration on game server
4. Verify game server Cloud Run service is running and accessible

### Backend can't create matches
1. Check `BOARDGAMEIO_SERVER_URL` environment variable in Cloud Run
2. Verify game server is accessible from backend (network connectivity)
3. Check backend logs for HTTP errors

### CORS errors
1. Verify production frontend URL is in allowed origins on both backend services
2. Check that credentials are properly configured (`allow_credentials: true`)

---

## Next Steps

1. **Set Environment Variables in GCP Cloud Run**:
   - Python Backend: Set `BOARDGAMEIO_SERVER_URL`
   
2. **Update Build Script for Production**:
   - Modify `package.json` build script to accept environment variables
   - Or use a build-time configuration file

3. **Add Health Checks**:
   - Verify all services have proper health check endpoints
   - Configure Cloud Run health checks if needed

4. **Monitoring & Logging**:
   - Set up Cloud Logging alerts
   - Monitor WebSocket connection errors
   - Track match creation/join failures

5. **Testing**:
   - Test full deployment flow
   - Verify WebSocket connections work through Cloud Run
   - Test with multiple concurrent users

---

## Additional Notes

- The game server uses port 8000 locally (changed from 8080 default to match expected configuration)
- All services use port 8080 in Cloud Run (standard Cloud Run requirement)
- The frontend is a Single Page Application (SPA) with routing handled client-side
- Firebase Hosting rewrites all routes to `/index.html` to support client-side routing



