# app/services/firebase_service.py
import os
from pathlib import Path

from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, firestore

# BAZA: katalog backend/ niezależnie od tego, skąd odpalasz projekt
BASE_DIR = Path(__file__).resolve().parents[2]  # .../backend

print("📁 BASE_DIR (backend):", BASE_DIR)

# Wczytaj .env z backend/.env
env_path = BASE_DIR / ".env"
print("📄 Loading .env from:", env_path)
load_dotenv(dotenv_path=env_path)

# Zmienna z .env, np. FIREBASE_CREDENTIALS=config/firebase-key.json
cred_env = os.getenv("FIREBASE_CREDENTIALS", "config/firebase-key.json")
print("🔥 FIREBASE_CREDENTIALS from .env:", cred_env)

# Pełna ścieżka do klucza
cred_path = BASE_DIR / cred_env
print("🔥 Full Firebase credentials path:", cred_path)

project_id = os.getenv("FIREBASE_PROJECT_ID")
print("🔥 FIREBASE_PROJECT_ID:", project_id)

if not cred_path.exists():
    raise FileNotFoundError(f"Firebase credentials not found at: {cred_path}")

cred = credentials.Certificate(str(cred_path))

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred, {"projectId": project_id})

db = firestore.client()