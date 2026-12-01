import firebase_admin
from firebase_admin import credentials, firestore
from .config import settings

# Reemplazamos los saltos de línea literales ("\n") por saltos reales
private_key = settings.FIREBASE_PRIVATE_KEY.replace("\\n", "\n")

cred = credentials.Certificate({
    "type": "service_account",
    "project_id": settings.FIREBASE_PROJECT_ID,
    "client_email": settings.FIREBASE_CLIENT_EMAIL,
    "private_key": private_key,
    "token_uri": "https://oauth2.googleapis.com/token",
})

# Verificamos si ya hay una app inicializada para evitar errores con el --reload de uvicorn
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()