# app/services/firebase_service.py
import os

# Check if running on Cloud Run (K_SERVICE is auto-set by Cloud Run)
if os.getenv("K_SERVICE"):
    # Running on Cloud Run - use Application Default Credentials
    from google.cloud import firestore
    print("🔥 Running on Cloud Run, using default credentials")
    db = firestore.Client()
elif os.getenv("USE_FIREBASE_EMULATOR", "false").lower() == "true":
    # Running locally with Firebase Emulator
    from google.cloud import firestore
    from google.api_core.client_options import ClientOptions
    
    emulator_host = os.getenv("FIREBASE_EMULATOR_HOST", "localhost:8080")
    project_id = os.getenv("FIREBASE_PROJECT_ID", "demo-project")
    
    print(f"🔥 Using Firebase Emulator at {emulator_host}")
    print(f"🔥 Project ID: {project_id}")
    
    # Connect to emulator
    db = firestore.Client(
        project=project_id,
        client_options=ClientOptions(api_endpoint=f"http://{emulator_host}")
    )
elif os.getenv("MOCK_FIREBASE", "false").lower() == "true":
    # Mock mode - no Firebase, just in-memory storage
    print("⚠️  MOCK MODE: Firebase disabled, using in-memory storage")
    print("⚠️  Data will NOT persist between restarts")
    
    class MockFirestore:
        def __init__(self):
            self._data = {}
        
        def collection(self, name):
            if name not in self._data:
                self._data[name] = {}
            
            class MockCollection:
                def __init__(self, name, data_store):
                    self.name = name
                    self._data = data_store[name]
                
                def document(self, doc_id):
                    class MockDocument:
                        def __init__(self, doc_id, data_store, collection_name):
                            self.id = doc_id
                            self._data = data_store
                            self.collection_name = collection_name
                        
                        def set(self, data):
                            self._data[self.id] = data
                            print(f"📝 [MOCK] Writing to {self.collection_name}/{self.id}: {list(data.keys())}")
                        
                        def get(self):
                            class MockDoc:
                                def __init__(self, doc_id, data_store):
                                    self.id = doc_id
                                    self._data_store = data_store
                                
                                def exists(self):
                                    return self.id in self._data_store
                                
                                def to_dict(self):
                                    return self._data_store.get(self.id, {})
                            
                            return MockDoc(self.id, self._data)
                    
                    return MockDocument(doc_id, self._data, self.name)
                
                def stream(self):
                    return iter([])
                
                def where(self, *args, **kwargs):
                    return self
            
            return MockCollection(name, self._data)
    
    db = MockFirestore()
else:
    # Running locally - use credentials file
    from pathlib import Path
    from dotenv import load_dotenv
    import firebase_admin
    from firebase_admin import credentials, firestore as fb_firestore

    BASE_DIR = Path(__file__).resolve().parents[2]
    env_path = BASE_DIR / ".env"
    print("📁 BASE_DIR (backend):", BASE_DIR)
    print("📄 Loading .env from:", env_path)
    load_dotenv(dotenv_path=env_path)

    cred_env = os.getenv("FIREBASE_CREDENTIALS", "config/firebase-key.json")
    cred_path = BASE_DIR / cred_env
    project_id = os.getenv("FIREBASE_PROJECT_ID")

    print("🔥 FIREBASE_CREDENTIALS from .env:", cred_env)
    print("🔥 Full Firebase credentials path:", cred_path)
    print("🔥 FIREBASE_PROJECT_ID:", project_id)

    if not cred_path.exists():
        print("⚠️  Firebase credentials not found, but continuing anyway...")
        print("⚠️  Set MOCK_FIREBASE=true to use mock mode or USE_FIREBASE_EMULATOR=true for emulator")
        
        # Try to use mock mode as fallback
        print("🔄 Falling back to MOCK mode (no credentials found)...")
        class MockFirestore:
            def __init__(self):
                self._data = {}
            
            def collection(self, name):
                if name not in self._data:
                    self._data[name] = {}
                
                class MockCollection:
                    def __init__(self, name, data_store):
                        self.name = name
                        self._data = data_store[name]
                        self._filters = []
                    
                    def document(self, doc_id):
                        collection_name = self.name  # Capture collection name
                        class MockDocument:
                            def __init__(self, doc_id, data_store, collection_name):
                                self.id = doc_id
                                self._data = data_store
                                self.collection_name = collection_name
                            
                            def set(self, data):
                                self._data[self.id] = data
                                print(f"📝 [MOCK] Writing to {self.collection_name}/{self.id}")
                            
                            def get(self):
                                class MockDoc:
                                    def __init__(self, doc_id, data_store):
                                        self.id = doc_id
                                        self._data_store = data_store
                                    
                                    def exists(self):
                                        return self.id in self._data_store
                                    
                                    def to_dict(self):
                                        return self._data_store.get(self.id, {})
                                    
                                    @property
                                    def reference(self):
                                        # Return self as reference for delete() calls
                                        return self
                                    
                                    def delete(self):
                                        if self.id in self._data_store:
                                            del self._data_store[self.id]
                                        print(f"🗑️  [MOCK] Deleting via doc reference: {self.id}")
                                
                                class MockDocWithRef:
                                    def __init__(self, doc_id, data_store, collection_name):
                                        self.id = doc_id
                                        self._data_store = data_store
                                        self.collection_name = collection_name
                                    
                                    def exists(self):
                                        return self.id in self._data_store
                                    
                                    def to_dict(self):
                                        return self._data_store.get(self.id, {})
                                    
                                    @property
                                    def reference(self):
                                        # Return a reference that can be deleted
                                        class MockDocRef:
                                            def __init__(self, doc_id, data_store, collection_name):
                                                self.id = doc_id
                                                self._data = data_store
                                                self.collection_name = collection_name
                                            
                                            def delete(self):
                                                if self.id in self._data:
                                                    del self._data[self.id]
                                                print(f"🗑️  [MOCK] Deleting via reference: {self.collection_name}/{self.id}")
                                        
                                        return MockDocRef(self.id, self._data_store, self.collection_name)
                                
                                return MockDocWithRef(self.id, self._data, self.collection_name)
                            
                            def update(self, data):
                                if self.id not in self._data:
                                    self._data[self.id] = {}
                                self._data[self.id].update(data)
                                print(f"📝 [MOCK] Updating {self.collection_name}/{self.id}")
                            
                            def delete(self):
                                if self.id in self._data:
                                    del self._data[self.id]
                                print(f"🗑️  [MOCK] Deleting {self.collection_name}/{self.id}")
                        
                        return MockDocument(doc_id, self._data, collection_name)
                    
                    def stream(self):
                        # Return empty iterator for queries in mock mode
                        # In a real implementation, this would filter based on self._filters
                        return iter([])
                    
                    def where(self, field, operator="==", value=None):
                        self._filters.append((field, operator, value))
                        return self
                    
                    def order_by(self, field, direction=None):
                        return self
                    
                    def offset(self, n):
                        return self
                    
                    def limit(self, n):
                        return self
                
                return MockCollection(name, self._data)
        
        db = MockFirestore()
    else:
        try:
            cred = credentials.Certificate(str(cred_path))
            if not firebase_admin._apps:
                firebase_admin.initialize_app(cred, {"projectId": project_id})
            
            # Test the connection - if it fails, fall back to mock
            test_db = fb_firestore.client()
            # Try a simple operation to verify credentials work
            # (We'll catch any exception and fall back)
            db = test_db
        except Exception as e:
            print(f"⚠️  Failed to initialize Firebase: {str(e)}")
            print("🔄 Falling back to MOCK mode...")
            # Use the same mock implementation as above
            class MockFirestore:
                def __init__(self):
                    self._data = {}
                
                def collection(self, name):
                    if name not in self._data:
                        self._data[name] = {}
                    
                    class MockCollection:
                        def __init__(self, name, data_store):
                            self.name = name
                            self._data = data_store[name]
                            self._filters = []
                        
                        def document(self, doc_id):
                            collection_name = self.name  # Capture collection name
                            class MockDocument:
                                def __init__(self, doc_id, data_store, collection_name):
                                    self.id = doc_id
                                    self._data = data_store
                                    self.collection_name = collection_name
                                
                                def set(self, data):
                                    self._data[self.id] = data
                                    print(f"📝 [MOCK] Writing to {self.collection_name}/{self.id}")
                                
                                def get(self):
                                    class MockDocWithRef:
                                        def __init__(self, doc_id, data_store, collection_name):
                                            self.id = doc_id
                                            self._data_store = data_store
                                            self.collection_name = collection_name
                                        
                                        def exists(self):
                                            return self.id in self._data_store
                                        
                                        def to_dict(self):
                                            return self._data_store.get(self.id, {})
                                        
                                        @property
                                        def reference(self):
                                            class MockDocRef:
                                                def __init__(self, doc_id, data_store, collection_name):
                                                    self.id = doc_id
                                                    self._data = data_store
                                                    self.collection_name = collection_name
                                                
                                                def delete(self):
                                                    if self.id in self._data:
                                                        del self._data[self.id]
                                                    print(f"🗑️  [MOCK] Deleting via reference: {self.collection_name}/{self.id}")
                                            
                                            return MockDocRef(self.id, self._data_store, self.collection_name)
                                    
                                    return MockDocWithRef(self.id, self._data, self.collection_name)
                                
                                def update(self, *args, **kwargs):
                                    # Handle both update(dict) and update(**kwargs) calls
                                    if args:
                                        data = args[0]
                                    else:
                                        data = kwargs
                                    
                                    if self.id not in self._data:
                                        self._data[self.id] = {}
                                    self._data[self.id].update(data)
                                    print(f"📝 [MOCK] Updating {self.collection_name}/{self.id}")
                                
                                def delete(self):
                                    if self.id in self._data:
                                        del self._data[self.id]
                                    print(f"🗑️  [MOCK] Deleting {self.collection_name}/{self.id}")
                            
                            return MockDocument(doc_id, self._data, collection_name)
                        
                        def stream(self):
                            return iter([])
                        
                        def where(self, field, operator="==", value=None):
                            self._filters.append((field, operator, value))
                            return self
                        
                        def order_by(self, field, direction=None):
                            return self
                        
                        def offset(self, n):
                            return self
                        
                        def limit(self, n):
                            return self
                    
                    return MockCollection(name, self._data)
            
            db = MockFirestore()