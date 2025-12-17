# Next Steps - Complete Deployment

## ✅ Step 1: Game Server Deployed
The game server is now running!

**Get the service URL:**
```bash
GAME_SERVER_URL=$(gcloud run services describe catchit-server --region europe-central2 --format 'value(status.url)' --project catch-it-f025f-479515)
echo "Game Server URL: $GAME_SERVER_URL"
```

---

## Step 2: Deploy Backend

```bash
./deploy-backend.sh
```

After deployment completes, note the backend URL and update it with the game server URL:

```bash
# Get the URLs
BACKEND_URL=$(gcloud run services describe catchit-backend --region europe-central2 --format 'value(status.url)' --project catch-it-f025f-479515)
GAME_SERVER_URL=$(gcloud run services describe catchit-server --region europe-central2 --format 'value(status.url)' --project catch-it-f025f-479515)

# Update backend environment variables
gcloud run services update catchit-backend \
    --region europe-central2 \
    --project catch-it-f025f-479515 \
    --update-env-vars "BOARDGAMEIO_SERVER_URL=$GAME_SERVER_URL"
```

---

## Step 3: Build and Deploy Frontend

```bash
# Get service URLs
BACKEND_URL=$(gcloud run services describe catchit-backend --region europe-central2 --format 'value(status.url)' --project catch-it-f025f-479515)
GAME_SERVER_URL=$(gcloud run services describe catchit-server --region europe-central2 --format 'value(status.url)' --project catch-it-f025f-479515)

# Build with production URLs
REACT_APP_API_URL=$BACKEND_URL \
REACT_APP_GAME_SERVER_URL=$GAME_SERVER_URL \
npm run build

# Deploy to Firebase
firebase deploy --only hosting
```

After deployment, note your frontend URL (e.g., `https://catch-it-f025f.web.app`)

---

## Step 4: Update CORS Configuration

Update both backend and game server with the frontend URL:

```bash
FRONTEND_URL="https://catch-it-f025f.web.app"

# Update backend CORS (escape commas properly)
gcloud run services update catchit-backend \
  --region europe-central2 \
  --project catch-it-f025f-479515 \
  --update-env-vars "^@^CORS_ORIGINS=${FRONTEND_URL},https://catch-it-f025f.firebaseapp.com@"

# Update game server CORS (escape commas properly)
gcloud run services update catchit-server \
    --region europe-central2 \
    --project catch-it-f025f-479515 \
    --update-env-vars "^@^CORS_ORIGINS=${FRONTEND_URL},https://catch-it-f025f.firebaseapp.com@"
```

---

## Step 5: Test!

1. Visit your frontend URL: `https://catch-it-f025f.web.app`
2. Create a match
3. Join with another browser/incognito window
4. Start the game
5. Play and verify everything works!

---

## Quick Commands Reference

### Get Service URLs
```bash
# Backend
gcloud run services describe catch-it-backend --region us-central1 --format 'value(status.url)' --project szpaqq-catchit-1

# Game Server
gcloud run services describe catch-it-game-server --region us-central1 --format 'value(status.url)' --project szpaqq-catchit-1

# List all services
gcloud run services list --region us-central1 --project szpaqq-catchit-1
```

### View Logs
```bash
# Backend logs
gcloud run services logs read catch-it-backend --region us-central1 --project szpaqq-catchit-1 --limit 50

# Game server logs
gcloud run services logs read catch-it-game-server --region us-central1 --project szpaqq-catchit-1 --limit 50
```

### Update Environment Variables
```bash
gcloud run services update SERVICE_NAME \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --update-env-vars "KEY=value,KEY2=value2"
```

