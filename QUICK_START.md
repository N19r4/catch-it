# Quick Start - Deploy to Your Projects

Your projects are configured:
- **GCP Project**: `catchit`
- **Firebase Project**: `catch-it-f025f`

## Step 1: Grant Permissions (One-time setup)

You need to grant yourself permissions on the GCP project. You'll need to be the project owner or have someone grant you access.

## Step 2: Enable APIs

```bash
gcloud services enable \
    cloudbuild.googleapis.com \
    run.googleapis.com \
    artifactregistry.googleapis.com \
    firestore.googleapis.com \
    firebase.googleapis.com \
    --project=catch-it-f025f-479515
```

## Step 3: Enable Firestore

1. Go to: https://console.firebase.google.com/project/catch-it-f025f/firestore
2. Click "Create database"
3. Start in **test mode** (for now)
4. Choose a region (e.g., `us-central` or `europe-west`)

## Step 4: Deploy Game Server (First)

```bash
./deploy-game-server.sh
```

**Note the service URL** when deployment completes (e.g., `https://catch-it-game-server-XXXXX.run.app`)

## Step 5: Deploy Backend

```bash
./deploy-backend.sh
```

After deployment, update environment variables with the game server URL:

```bash
REGION=us-central1  # or your region
GAME_SERVER_URL="https://catch-it-game-server-XXXXX.run.app"  # From step 4

gcloud run services update catch-it-backend \
    --region $REGION \
    --update-env-vars "BOARDGAMEIO_SERVER_URL=$GAME_SERVER_URL"
```

**Note the backend URL** (e.g., `https://catch-it-backend-XXXXX.run.app`)

## Step 6: Build and Deploy Frontend

```bash
# Get your service URLs
BACKEND_URL=$(gcloud run services describe catch-it-backend --region us-central1 --format 'value(status.url)')
GAME_SERVER_URL=$(gcloud run services describe catch-it-game-server --region us-central1 --format 'value(status.url)')

# Build with production URLs
REACT_APP_API_URL=$BACKEND_URL \
REACT_APP_GAME_SERVER_URL=$GAME_SERVER_URL \
npm run build

# Deploy to Firebase
firebase deploy --only hosting
```

## Step 7: Update CORS (Final Step)

Update both services with the frontend URL:

```bash
REGION=us-central1
FRONTEND_URL="https://catch-it-szpaq.web.app"

# Update backend CORS
gcloud run services update catch-it-backend \
    --region $REGION \
    --update-env-vars "CORS_ORIGINS=$FRONTEND_URL,https://catch-it-szpaq.firebaseapp.com"

# Update game server CORS  
gcloud run services update catch-it-game-server \
    --region $REGION \
    --update-env-vars "CORS_ORIGINS=$FRONTEND_URL,https://catch-it-szpaq.firebaseapp.com"
```

## Step 8: Test!

Visit: https://catch-it-f025f.web.app

Try creating a match and playing!

---

## Troubleshooting

### Permission Errors
If you see permission errors, make sure you're the project owner:
- https://console.cloud.google.com/iam-admin/iam?project=catch-it-f025f-479515

### Billing Not Enabled
Cloud Run requires billing (even for free tier):
- https://console.cloud.google.com/iam-admin/iam?project=catch-it-f025f-479515

### Check Logs
```bash
# Backend logs
gcloud run services logs read catch-it-backend --region us-central1 --limit 50

# Game server logs
gcloud run services logs read catch-it-game-server --region us-central1 --limit 50
```

