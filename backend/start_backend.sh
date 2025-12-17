#!/bin/bash

# Script to start the backend server with virtual environment

cd "$(dirname "$0")"

if [ ! -d "venv" ]; then
    echo "⚠ Virtual environment not found! Please run 'npm run install:all' first."
    exit 1
fi

source venv/bin/activate
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001



