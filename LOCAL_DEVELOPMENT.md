# Local Development Setup

## Quick Start: Mock Mode (No Firebase Required)

The easiest way to test locally is to use **Mock Mode**, which stores data in memory without requiring Firebase credentials.

### Option 1: Mock Mode (Recommended for Quick Testing)

Just restart your backend - it will automatically fall back to mock mode if Firebase credentials are not found or invalid.

```bash
# The backend will automatically use mock mode if credentials are missing
npm run dev
```

Or explicitly enable mock mode:

```bash
# Set environment variable
export MOCK_FIREBASE=true
npm run dev
```

**Note**: Mock mode stores data in memory only - data is lost when the server restarts.

---

## Option 2: Firebase Emulator (Full Local Testing)

For a more realistic setup that matches production, use the Firebase Emulator Suite.

### Install Firebase Tools

```bash
npm install -g firebase-tools
```

### Initialize Firebase Emulator (if not already done)

```bash
firebase init emulators
```

Select:
- Firestore Emulator

### Start Firebase Emulator

```bash
# Start emulator on port 8080 (default)
firebase emulators:start --only firestore
```

Or create a script in `package.json`:

```json
"scripts": {
  "emulator": "firebase emulators:start --only firestore"
}
```

### Configure Backend to Use Emulator

Create/update `backend/.env` file:

```bash
USE_FIREBASE_EMULATOR=true
FIREBASE_EMULATOR_HOST=localhost:8080
FIREBASE_PROJECT_ID=demo-project
```

Or set environment variables:

```bash
export USE_FIREBASE_EMULATOR=true
export FIREBASE_EMULATOR_HOST=localhost:8080
export FIREBASE_PROJECT_ID=demo-project
npm run dev
```

### Start Everything

```bash
# Terminal 1: Firebase Emulator
firebase emulators:start --only firestore

# Terminal 2: All services
npm run dev
```

---

## Option 3: Use Real Firebase (Requires Valid Credentials)

If you have valid Firebase credentials:

1. Download service account key from Firebase Console
2. Save as `backend/config/firebase-key.json`
3. Set `FIREBASE_PROJECT_ID` in `backend/.env`:

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CREDENTIALS=config/firebase-key.json
```

---

## Environment Variables Reference

### Backend (.env file in `backend/` directory)

| Variable | Description | Default |
|----------|-------------|---------|
| `MOCK_FIREBASE` | Use mock in-memory storage | `false` |
| `USE_FIREBASE_EMULATOR` | Use Firebase Emulator | `false` |
| `FIREBASE_EMULATOR_HOST` | Emulator host:port | `localhost:8080` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | `demo-project` |
| `FIREBASE_CREDENTIALS` | Path to credentials file | `config/firebase-key.json` |
| `BOARDGAMEIO_SERVER_URL` | Game server URL | `http://localhost:8000` |

---

## Testing Your Setup

After starting the services, test the API:

```bash
# Health check
curl http://localhost:8001/

# Create a match (should work with mock mode)
curl -X POST http://localhost:8001/games/catch-it/matches/create \
  -H "Content-Type: application/json" \
  -d '{
    "playerName": "TestPlayer",
    "numPlayers": 2,
    "isPrivate": false
  }'
```

---

## Troubleshooting

### "Invalid JWT Signature" Error

**Solution**: Use Mock Mode or Firebase Emulator instead of real Firebase credentials.

### Emulator Not Starting

1. Check if port 8080 is available: `lsof -i :8080`
2. Try a different port: `firebase emulators:start --only firestore --port 9090`
3. Update `FIREBASE_EMULATOR_HOST=localhost:9090` in your `.env`

### Mock Mode Data Not Persisting

This is expected - mock mode stores data in memory only. Restart the server to clear data.

---

## Recommended Setup for Local Development

**For quick testing**: Use Mock Mode (automatic fallback)
```bash
npm run dev  # Automatically uses mock if credentials missing
```

**For realistic testing**: Use Firebase Emulator
```bash
# Terminal 1
firebase emulators:start --only firestore

# Terminal 2  
export USE_FIREBASE_EMULATOR=true
npm run dev
```



