# app/services/firebase_service.py
import os
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, firestore

load_dotenv()

cred_path = os.getenv("FIREBASE_CREDENTIALS")
print("🔥 FIREBASE PATH:", cred_path)
project_id = os.getenv("FIREBASE_PROJECT_ID")

cred = credentials.Certificate(cred_path)

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred, {"projectId": project_id})

db = firestore.client()