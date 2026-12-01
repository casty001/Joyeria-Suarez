from fastapi import Header, HTTPException
from firebase_admin import auth

def verificar_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Encabezado de autorización faltante o inválido")

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Token no proporcionado")

    try:
        decoded_token = auth.verify_id_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    if not decoded_token.get("admin", False):
        raise HTTPException(status_code=403, detail="No tienes permisos de administrador")

    return decoded_token