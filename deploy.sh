#!/bin/bash

# GCP Deployment Script for Catch-It Game
# This script helps deploy the game to Google Cloud Platform

set -e  # Exit on error

echo "🚀 Catch-It Game Deployment Script"
echo "=================================="
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI not found. Please install Google Cloud SDK first."
    exit 1
fi

# Check authentication
echo "📋 Checking authentication..."
ACCOUNT=$(gcloud config get-value account 2>/dev/null || echo "")
if [ -z "$ACCOUNT" ]; then
    echo "❌ No account authenticated. Please run: gcloud auth login"
    exit 1
fi
echo "✅ Authenticated as: $ACCOUNT"
echo ""

# Function to create or select project
setup_project() {
    echo "📁 Setting up GCP project..."
    read -p "Enter your GCP project ID (or press Enter to create new): " PROJECT_ID
    
    if [ -z "$PROJECT_ID" ]; then
        read -p "Enter a project name for your new project: " PROJECT_NAME
        PROJECT_ID=$(echo "$PROJECT_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd '[:alnum:]-')
        
        echo "Creating project: $PROJECT_ID"
        gcloud projects create "$PROJECT_ID" --name="$PROJECT_NAME" || {
            echo "❌ Failed to create project. It might already exist."
            read -p "Use existing project $PROJECT_ID? (y/n): " USE_EXISTING
            if [ "$USE_EXISTING" != "y" ]; then
                exit 1
            fi
        }
    fi
    
    # Set the project
    gcloud config set project "$PROJECT_ID"
    echo "✅ Using project: $PROJECT_ID"
    
    # Enable billing (informational)
    echo ""
    echo "⚠️  Make sure billing is enabled for project $PROJECT_ID"
    echo "   Visit: https://console.cloud.google.com/billing?project=$PROJECT_ID"
    read -p "Press Enter when billing is enabled (or Ctrl+C to cancel)..."
}

# Function to enable required APIs
enable_apis() {
    echo ""
    echo "🔌 Enabling required APIs..."
    gcloud services enable \
        cloudbuild.googleapis.com \
        run.googleapis.com \
        artifactregistry.googleapis.com \
        firestore.googleapis.com \
        firebase.googleapis.com \
        --project="$PROJECT_ID"
    echo "✅ APIs enabled"
}

# Function to set up Cloud Run region
setup_region() {
    echo ""
    read -p "Enter Cloud Run region (default: us-central1): " REGION
    REGION=${REGION:-us-central1}
    echo "✅ Using region: $REGION"
}

# Main deployment flow
echo "Step 1: Project Setup"
setup_project

echo ""
echo "Step 2: Enable APIs"
enable_apis

echo ""
echo "Step 3: Region Selection"
setup_region

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Run deployment script for each service"
echo "2. Set environment variables in Cloud Run"
echo "3. Deploy frontend to Firebase Hosting"
echo ""
echo "Project ID: $PROJECT_ID"
echo "Region: $REGION"

