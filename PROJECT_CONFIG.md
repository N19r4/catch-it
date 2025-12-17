# Project Configuration

## Current Project IDs

- **GCP Project**: `szpaqq-catchit-1`
- **Firebase Project**: `catch-it-szpaq`

## Configuration Status

✅ `.firebaserc` - Updated to use `catch-it-szpaq`  
✅ `gcloud config` - Set to `szpaqq-catchit-1`

## Next Steps

1. **Enable required APIs** (if not already done):
   ```bash
   gcloud services enable \
       cloudbuild.googleapis.com \
       run.googleapis.com \
       artifactregistry.googleapis.com \
       firestore.googleapis.com \
       firebase.googleapis.com \
       --project=szpaqq-catchit-1
   ```

2. **Link Firebase to GCP project** (if needed):
   - Go to: https://console.firebase.google.com/project/catch-it-szpaq/settings/general
   - Check if it's linked to GCP project `szpaqq-catchit-1`
   - If not, link them

3. **Enable Firestore** (if not already done):
   - Go to: https://console.firebase.google.com/project/catch-it-szpaq/firestore
   - Click "Create database"
   - Choose mode (Start in test mode for now)
   - Select region

4. **Deploy services** using the deployment scripts:
   - `./deploy-game-server.sh` (deploy first)
   - `./deploy-backend.sh` (deploy second)
   - Build and deploy frontend (after backend URLs are known)

## Environment Variables to Set After Deployment

### Backend (Cloud Run)
```bash
BOARDGAMEIO_SERVER_URL=https://catch-it-game-server-XXXXX.run.app
CORS_ORIGINS=https://catch-it-szpaq.web.app,https://catch-it-szpaq.firebaseapp.com
FIREBASE_PROJECT_ID=catch-it-szpaq
```

### Game Server (Cloud Run)
```bash
CORS_ORIGINS=https://catch-it-szpaq.web.app,https://catch-it-szpaq.firebaseapp.com
```

### Frontend (Build Time)
```bash
REACT_APP_API_URL=https://catch-it-backend-XXXXX.run.app
REACT_APP_GAME_SERVER_URL=https://catch-it-game-server-XXXXX.run.app
```

Replace `XXXXX` with your actual Cloud Run service URLs after deployment.

