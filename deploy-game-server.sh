#!/bin/bash

# Deploy Node.js Game Server to Cloud Run

set -e

PROJECT_ID=$(gcloud config get-value project)
REGION=${REGION:-europe-central2}
SERVICE_NAME="catchit-server"

echo "🚀 Deploying Game Server to Cloud Run"
echo "Project: $PROJECT_ID"
echo "Region: $REGION"
echo "Service: $SERVICE_NAME"
echo ""

# Create a temporary directory for the Docker context
TEMP_DIR=$(mktemp -d)
echo "📦 Preparing build context in $TEMP_DIR"

# Copy necessary files
cp Dockerfile "$TEMP_DIR/"
mkdir -p "$TEMP_DIR/server"
cp server/package*.json "$TEMP_DIR/server/"
cp server/server.js "$TEMP_DIR/server/"
mkdir -p "$TEMP_DIR/src/game"
cp src/game/game.js "$TEMP_DIR/src/game/"
cp src/game/cardConstants.js "$TEMP_DIR/src/game/"

echo "📦 Building container..."
cd "$TEMP_DIR"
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
echo "✅ Game Server deployed!"
echo "Service URL: $SERVICE_URL"
echo ""
echo "⚠️  Don't forget to set CORS_ORIGINS environment variable:"
echo "   - Set after frontend is deployed"

# Cleanup
cd - > /dev/null
rm -rf "$TEMP_DIR"

