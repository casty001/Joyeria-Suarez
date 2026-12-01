import os
import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from app.dependencies.auth import verificar_admin  # cámbialo a app.auth si tu función está ahí

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)


@router.post("/imagen")
async def subir_imagen(
    file: UploadFile = File(...),
    user=Depends(verificar_admin),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen.")

    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder="joyeria-suarez/productos",
        )
        return {
            "ok": True,
            "url": result["secure_url"],
            "public_id": result["public_id"],
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error subiendo a Cloudinary: {str(e)}"
        )