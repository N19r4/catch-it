#!/bin/bash

# Deploy Python Backend to Cloud Run

set -e

PROJECT_ID=$(gcloud config get-value project)
REGION=${REGION:-europe-central2}
SERVICE_NAME="catchit-backend"

echo "🚀 Deploying Backend to Cloud Run"
echo "Project: $PROJECT_ID"
echo "Region: $REGION"
echo "Service: $SERVICE_NAME"
echo ""

# Build and deploy
cd backend

echo "📦 Building container..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

echo ""
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --port 8080 \
    --memory 512Mi \
    --cpu 1 \
    --timeout 300 \
    --max-instances 10

# Get the service URL
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region $REGION --format 'value(status.url)')

echo ""
echo "✅ Backend deployed!"
echo "Service URL: $SERVICE_URL"
echo ""
echo "⚠️  Don't forget to set environment variables:"
echo "   - BOARDGAMEIO_SERVER_URL (set after game server is deployed)"
echo "   - CORS_ORIGINS (set after frontend is deployed)"
echo ""

cd ..

