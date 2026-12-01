from app.firebase import db  # asegura que firebase_admin ya esté inicializado
from firebase_admin import auth

UID_ADMIN = "enZ6XHBJ1EgjcmFplay9lgdiGjh1"
auth.set_custom_user_claims(UID_ADMIN, {"admin": True})
print("Permiso admin asignado correctamente.")