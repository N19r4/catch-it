#!/bin/bash

# Script to update CORS configuration for both services

PROJECT_ID="catch-it-f025f-479515"
REGION="europe-central2"
FRONTEND_URL="https://catch-it-f025f.web.app"

echo "🌐 Updating CORS configuration"
echo "Frontend URL: $FRONTEND_URL"
echo ""

# Update backend CORS
echo "Updating backend CORS..."
gcloud run services update catch-it-backend \
    --region $REGION \
    --project $PROJECT_ID \
    --update-env-vars "CORS_ORIGINS=${FRONTEND_URL},https://catch-it-f025f.firebaseapp.com"

echo ""

# Update game server CORS
echo "Updating game server CORS..."
gcloud run services update catch-it-game-server \
    --region $REGION \
    --project $PROJECT_ID \
    --update-env-vars "CORS_ORIGINS=${FRONTEND_URL},https://catch-it-f025f.firebaseapp.com"

echo ""
echo "✅ CORS configuration updated!"

