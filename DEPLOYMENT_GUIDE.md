# Complete Deployment Guide

This guide walks you through deploying the Catch-It game to Google Cloud Platform step by step.

## Prerequisites

1. **Google Cloud SDK (gcloud CLI)** - Must be installed and authenticated
2. **Firebase CLI** - Install with `npm install -g firebase-tools`
3. **A Google account** - Personal or work account with billing enabled
4. **Billing enabled** - Required for Cloud Run (free tier available)

## Project Configuration

Before starting, ensure you have:
- **GCP Project ID**: `szpaqq-catchit-1` (or your project ID)
- **Firebase Project ID**: `catch-it-szpaq` (or your Firebase project ID)

Update these in the scripts if using different project IDs.

---

## Step 1: Authenticate and Set Up Project

### 1.1 Authenticate with Google Cloud

```bash
# Login with your Google account
gcloud auth login

# Set your project
gcloud config set project szpaqq-catchit-1

# Verify the account and project
gcloud auth list
gcloud config get-value project
```

### 1.2 Initialize Firebase

```bash
# Login to Firebase (if not already logged in)
firebase login

# Use your Firebase project
firebase use catch-it-szpaq
```

### 1.3 Enable Required APIs

Run the setup script or manually enable APIs:

```bash
# Option 1: Use the setup script (interactive)
./deploy.sh

# Option 2: Enable APIs manually
gcloud services enable \
    cloudbuild.googleapis.com \
    run.googleapis.com \
    artifactregistry.googleapis.com \
    firestore.googleapis.com \
    firebase.googleapis.com \
    --project=szpaqq-catchit-1
```

---

## Step 2: Create Firestore Database

**Important**: Firestore must be created before deploying the backend, otherwise match creation will fail.

### Option 1: Use the Script (Recommended)

```bash
./fix-firestore.sh
```

### Option 2: Manual Setup

```bash
gcloud firestore databases create \
    --location=us-central1 \
    --type=firestore-native \
    --project=szpaqq-catchit-1
```

### Option 3: Firebase Console

1. Visit: https://console.firebase.google.com/project/catch-it-szpaq/firestore
2. Click "Create database"
3. Choose "Start in test mode" (for now)
4. Select region: `us-central1` (or your preferred region)
5. Click "Enable"

**Wait 1-2 minutes** for the database to be fully available before proceeding.

---

## Step 3: Deploy Services

Deploy in this order: **Game Server → Backend → Frontend**

### 3.1 Deploy Game Server

```bash
./deploy-game-server.sh
```

**After deployment, note the service URL** (e.g., `https://catch-it-game-server-xxxxx.run.app`)

You can get it with:
```bash
gcloud run services describe catch-it-game-server \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1
```

### 3.2 Deploy Backend

```bash
./deploy-backend.sh
```

**After deployment, configure the backend** to connect to the game server:

```bash
# Get the game server URL
GAME_SERVER_URL=$(gcloud run services describe catch-it-game-server \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1)

# Update backend environment variables
gcloud run services update catch-it-backend \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --update-env-vars "BOARDGAMEIO_SERVER_URL=${GAME_SERVER_URL}"
```

**Note the backend URL** for the next step:
```bash
BACKEND_URL=$(gcloud run services describe catch-it-backend \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1)
echo "Backend URL: $BACKEND_URL"
```

### 3.3 Build and Deploy Frontend

```bash
# Get service URLs
BACKEND_URL=$(gcloud run services describe catch-it-backend \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1)
GAME_SERVER_URL=$(gcloud run services describe catch-it-game-server \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1)

# Build with production URLs
REACT_APP_API_URL=$BACKEND_URL \
REACT_APP_GAME_SERVER_URL=$GAME_SERVER_URL \
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

**After deployment, note the frontend URL** (e.g., `https://catch-it-szpaq.web.app`)

---

## Step 4: Configure CORS

After all services are deployed, update CORS configuration to allow the frontend to communicate with backend and game server.

### Option 1: Use the Script (Recommended)

```bash
./fix-cors.sh
```

The script updates both backend and game server with the frontend URL.

### Option 2: Manual Configuration

```bash
FRONTEND_URL="https://catch-it-szpaq.web.app"

# Update backend CORS
gcloud run services update catch-it-backend \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --update-env-vars "CORS_ORIGINS=${FRONTEND_URL},https://catch-it-szpaq.firebaseapp.com"

# Update game server CORS
gcloud run services update catch-it-game-server \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --update-env-vars "CORS_ORIGINS=${FRONTEND_URL},https://catch-it-szpaq.firebaseapp.com"
```

**Important**: Use `${FRONTEND_URL}` (with braces) to avoid shell parsing issues with commas.

---

## Step 5: Test Deployment

1. Visit your frontend URL: `https://catch-it-szpaq.web.app`
2. Create a match
3. Open the match link in another browser/incognito window
4. Join as a second player
5. Start the game
6. Verify gameplay works correctly

---

## Available Scripts

All deployment scripts are located in the project root:

### `deploy.sh`
Interactive setup script that helps you:
- Create or select a GCP project
- Enable required APIs
- Set up the region

**Usage:**
```bash
./deploy.sh
```

### `deploy-game-server.sh`
Deploys the Node.js game server to Cloud Run.

**Usage:**
```bash
./deploy-game-server.sh
```

**What it does:**
- Builds Docker container
- Deploys to Cloud Run
- Shows the service URL

### `deploy-backend.sh`
Deploys the Python FastAPI backend to Cloud Run.

**Usage:**
```bash
./deploy-backend.sh
```

**What it does:**
- Builds Docker container
- Deploys to Cloud Run
- Shows the service URL

**After deployment:** Remember to set `BOARDGAMEIO_SERVER_URL` environment variable.

### `fix-firestore.sh`
Creates Firestore database if it doesn't exist.

**Usage:**
```bash
./fix-firestore.sh
```

**What it does:**
- Checks if Firestore database exists
- Creates it in Native mode if missing
- Uses region: `us-central1`

### `fix-cors.sh`
Updates CORS configuration for both backend and game server.

**Usage:**
```bash
./fix-cors.sh
```

**What it does:**
- Updates backend CORS with frontend URL
- Updates game server CORS with frontend URL
- Uses frontend URL: `https://catch-it-szpaq.web.app`

**Note:** Run this **after** frontend is deployed.

---

## Environment Variables Reference

### Backend (Cloud Run)

```bash
# Required
BOARDGAMEIO_SERVER_URL=https://catch-it-game-server-xxxxx.run.app

# Required (set after frontend deployment)
CORS_ORIGINS=https://catch-it-szpaq.web.app,https://catch-it-szpaq.firebaseapp.com

# Optional
FIREBASE_PROJECT_ID=catch-it-szpaq
ENABLE_BOARDGAMEIO=true
```

### Game Server (Cloud Run)

```bash
# Required (set after frontend deployment)
CORS_ORIGINS=https://catch-it-szpaq.web.app,https://catch-it-szpaq.firebaseapp.com

# PORT is automatically set by Cloud Run (8080)
```

### Frontend (Build Time)

```bash
REACT_APP_API_URL=https://catch-it-backend-xxxxx.run.app
REACT_APP_GAME_SERVER_URL=https://catch-it-game-server-xxxxx.run.app
```

---

## Quick Command Reference

### Get Service URLs

```bash
# Backend
gcloud run services describe catch-it-backend \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1

# Game Server
gcloud run services describe catch-it-game-server \
    --region us-central1 \
    --format 'value(status.url)' \
    --project szpaqq-catchit-1

# List all services
gcloud run services list \
    --region us-central1 \
    --project szpaqq-catchit-1
```

### View Logs

```bash
# Backend logs
gcloud run services logs read catch-it-backend \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --limit 50

# Game server logs
gcloud run services logs read catch-it-game-server \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --limit 50
```

### Update Environment Variables

```bash
gcloud run services update SERVICE_NAME \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --update-env-vars "KEY=value,KEY2=value2"
```

### View Current Environment Variables

```bash
gcloud run services describe SERVICE_NAME \
    --region us-central1 \
    --project szpaqq-catchit-1 \
    --format="value(spec.template.spec.containers[0].env)"
```

---

## Troubleshooting

### "Database does not exist" Error

**Solution:** Run `./fix-firestore.sh` to create the Firestore database.

### CORS Errors in Browser

**Solution:** 
1. Verify frontend URL is correct
2. Run `./fix-cors.sh` to update CORS configuration
3. Wait 1-2 minutes for changes to propagate
4. Hard refresh browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Service Won't Start / Port Issues

**Solution:** 
- Cloud Run automatically sets `PORT=8080`, don't set it manually
- Check logs: `gcloud run services logs read SERVICE_NAME --region us-central1 --limit 50`

### Authentication Errors

```bash
# Check current account
gcloud auth list

# Switch account
gcloud auth login

# Set project
gcloud config set project szpaqq-catchit-1
```

### Permission Errors

Make sure you have Owner or Editor role on the GCP project:
- Visit: https://console.cloud.google.com/iam-admin/iam?project=szpaqq-catchit-1
- Verify your account has the required permissions

### Build Failures

```bash
# Check build logs
gcloud builds list --limit=5 --project szpaqq-catchit-1
gcloud builds log BUILD_ID --project szpaqq-catchit-1
```

---

## Deployment Checklist

Use this checklist to ensure everything is configured:

- [ ] Authenticated with `gcloud auth login`
- [ ] Project set: `gcloud config set project szpaqq-catchit-1`
- [ ] Firebase project configured: `firebase use catch-it-szpaq`
- [ ] Required APIs enabled
- [ ] Firestore database created
- [ ] Game server deployed and URL noted
- [ ] Backend deployed
- [ ] Backend `BOARDGAMEIO_SERVER_URL` configured
- [ ] Frontend built with correct URLs
- [ ] Frontend deployed to Firebase Hosting
- [ ] Frontend URL noted
- [ ] CORS configured on backend
- [ ] CORS configured on game server
- [ ] Tested full game flow

---

## Next Steps After Deployment

1. **Set up Firestore Security Rules** (if using test mode)
   - Visit: https://console.firebase.google.com/project/catch-it-szpaq/firestore/rules

2. **Configure Firebase Authentication** (if needed)
   - Visit: https://console.firebase.google.com/project/catch-it-szpaq/authentication

3. **Set up Monitoring and Alerts**
   - Cloud Logging: https://console.cloud.google.com/logs?project=szpaqq-catchit-1
   - Set up alerts for errors

4. **Configure Custom Domain** (optional)
   - Firebase Hosting: https://console.firebase.google.com/project/catch-it-szpaq/hosting
   - Add custom domain

5. **Set up CI/CD Pipeline** (optional)
   - Use Cloud Build for automatic deployments
   - Trigger on git push

---

## Support

For issues or questions:
1. Check logs using the commands above
2. Review the troubleshooting section
3. Check GCP Console for service status
4. Verify all environment variables are set correctly
