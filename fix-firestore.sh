#!/bin/bash

# Script to create Firestore database

PROJECT_ID="catch-it-f025f-479515"
REGION="europe-central2"  # Change if you prefer a different region

echo "🔥 Creating Firestore database for project: $PROJECT_ID"
echo ""

# Check if database exists
EXISTS=$(gcloud firestore databases list --project $PROJECT_ID --format="value(name)" 2>/dev/null | wc -l)

if [ "$EXISTS" -gt 0 ]; then
    echo "✅ Firestore database already exists!"
    gcloud firestore databases list --project $PROJECT_ID
else
    echo "📦 Creating Firestore database..."
    echo "   This will create a Firestore database in Native mode"
    echo "   Region: $REGION"
    echo ""
    
    # Create Firestore database
    gcloud firestore databases create \
        --location=$REGION \
        --type=firestore-native \
        --project=$PROJECT_ID
    
    echo ""
    echo "✅ Firestore database created!"
    echo ""
    echo "⚠️  Note: It may take a few minutes for the database to be fully available."
fi

