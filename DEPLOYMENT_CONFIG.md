# Deployment Configuration Guide

This document outlines all environment variables and configuration needed for production deployment.

## Environment Variables

### Frontend (Firebase Hosting)

**Set during build time** (`npm run build`):

```bash
REACT_APP_API_URL=https://your-backend-service.run.app
REACT_APP_GAME_SERVER_URL=https://your-game-server-service.run.app
```

**Build command:**
```bash
REACT_APP_API_URL=https://your-backend-service.run.app \
REACT_APP_GAME_SERVER_URL=https://your-game-server-service.run.app \
npm run build
```

### Python Backend (Cloud Run)

**Required environment variables:**

```bash
# Game server URL for boardgame.io integration
BOARDGAMEIO_SERVER_URL=https://your-game-server-service.run.app

# CORS allowed origins (comma-separated)
CORS_ORIGINS=https://your-frontend-domain.web.app,https://your-frontend-domain.firebaseapp.com

# Firebase configuration (if not using service account file)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CREDENTIALS=config/firebase-key.json

# Optional: Enable/disable boardgame.io integration
ENABLE_BOARDGAMEIO=true
```

**Service account credentials:**
- Ensure `config/firebase-key.json` is available in the container, OR
- Set `GOOGLE_APPLICATION_CREDENTIALS` environment variable pointing to the credentials file

### Game Server (Cloud Run)

**Required environment variables:**

```bash
# Port (usually set automatically by Cloud Run, but can override)
PORT=8080

# CORS allowed origins (comma-separated)
CORS_ORIGINS=https://your-frontend-domain.web.app,https://your-frontend-domain.firebaseapp.com
```

## CORS Configuration

Both services now support environment variable configuration for CORS origins.

**Default origins (if CORS_ORIGINS not set):**
- Backend: `http://localhost:3000,https://catch-it-f025f.web.app`
- Game Server: `http://localhost:3000,https://catch-it-f025f.web.app`

**Production setup:**
Set `CORS_ORIGINS` in Cloud Run to include all your frontend domains:
```bash
CORS_ORIGINS=https://your-app.web.app,https://your-app.firebaseapp.com,https://your-custom-domain.com
```

## Middleware Order

The backend middleware is correctly ordered:
1. **CORS Middleware** - Handles preflight OPTIONS requests first
2. **Request Logging Middleware** - Logs all requests and responses
3. **Global Exception Handler** - Catches unhandled exceptions

This ensures CORS headers are properly set before any request processing.

## Health Check Endpoints

All services have health check endpoints:
- **Backend**: `GET /` - Returns `{"status": "ok"}`
- **Game Server**: Automatically provided by boardgame.io

## Logging

All services use structured logging:
- **Backend**: Python `logging` module with structured `extra` fields for GCP Cloud Logging
- **Game Server**: Console logs (captured by Cloud Run)

## Security Notes

1. **CORS**: Only allow your frontend domains. Never use `["*"]` in production.
2. **Credentials**: Store Firebase service account keys securely (Cloud Run secrets or environment variables).
3. **HTTPS**: All services should use HTTPS in production (Cloud Run provides this automatically).

## Testing Deployment

After deployment, test:
1. Health checks on all services
2. CORS preflight requests (OPTIONS)
3. Full game flow: Create → Join → Start → Play
4. WebSocket connections from frontend to game server
5. Backend → Game Server HTTP requests

## Troubleshooting

### CORS Errors
- Verify `CORS_ORIGINS` includes your frontend domain (exact match required)
- Check that `allow_credentials: true` matches `Access-Control-Allow-Credentials: true`
- Ensure OPTIONS requests are handled correctly

### Connection Timeouts
- Verify `BOARDGAMEIO_SERVER_URL` is correct in backend
- Check Cloud Run service URLs are accessible
- Ensure firewall rules allow inter-service communication

### WebSocket Issues
- Verify game server CORS allows your frontend origin
- Check Cloud Run supports WebSocket connections (should work automatically)
- Test WebSocket endpoint: `wss://your-game-server.run.app`



