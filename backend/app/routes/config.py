from fastapi import APIRouter, Depends
from ..schemas.config import ConfiguracionBase, ConfiguracionUpdate
from ..dependencies.auth import verificar_admin
from ..firebase import db

router = APIRouter(prefix="/api/config", tags=["Configuración"])


@router.get("/", response_model=ConfiguracionBase)
async def obtener_configuracion():
    doc_ref = db.collection("configuracion").document("global")
    doc = doc_ref.get()
    defaults = ConfiguracionBase().model_dump()

    if doc.exists:
        data = doc.to_dict() or {}
        return {**defaults, **data}

    doc_ref.set(defaults)
    return defaults


@router.put("/", response_model=ConfiguracionBase)
async def actualizar_configuracion(
    config: ConfiguracionUpdate,
    _admin: dict = Depends(verificar_admin),
):
    doc_ref = db.collection("configuracion").document("global")
    datos = config.model_dump(exclude_unset=True)
    doc_ref.set(datos, merge=True)

    defaults = ConfiguracionBase().model_dump()
    actualizado = doc_ref.get().to_dict() or {}
    return {**defaults, **actualizado}