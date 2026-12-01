from fastapi import APIRouter, HTTPException, Depends, Query
from datetime import datetime, timezone
from google.cloud.firestore import DELETE_FIELD
import unicodedata

from app.firebase import db
from app.schemas.producto import ProductoCreate, ProductoUpdate
from app.dependencies.auth import verificar_admin

router = APIRouter()


def _norm(texto):
    t = unicodedata.normalize("NFD", str(texto or ""))
    return "".join(c for c in t if unicodedata.category(c) != "Mn").lower()


@router.get("")
def listar_productos(
    limit: int = Query(20, ge=1, le=50),
    start_after: str | None = None,
    search: str | None = None,
    categoria: str | None = None,
):
    docs = db.collection("productos").stream()
    productos = []

    for d in docs:
        x = d.to_dict() or {}
        if not x.get("activo", True):
            continue
        nombre = x.get("nombre") or ""
        cat = x.get("categoria") or ""
        material = x.get("material") or ""
        productos.append(
            {
                "id": d.id,
                "nombre": nombre,
                "descripcion_corta": x.get("descripcion_corta") or "",
                "precio": x.get("precio", 0),
                "material": material,
                "peso_gramos": x.get("peso_gramos"),
                "categoria": cat,
                "stock": x.get("stock", 1),
                "estado": x.get("estado", "disponible"),
                "imagenes": x.get("imagenes") or [],
                "destacado": bool(x.get("destacado", False)),
                "_norm": _norm(f"{nombre} {cat} {material}"),
                "_creado": x.get("creadoEn") or "",
            }
        )

    productos.sort(key=lambda p: p["_creado"], reverse=True)

    if categoria and categoria.strip():
        cat_norm = _norm(categoria)
        productos = [p for p in productos if _norm(p["categoria"]) == cat_norm]

    if search and search.strip():
        palabras = _norm(search).split()
        productos = [p for p in productos if all(w in p["_norm"] for w in palabras)]

    inicio = 0
    if start_after:
        ids = [p["id"] for p in productos]
        if start_after not in ids:
            return {"items": [], "next_cursor": None}
        inicio = ids.index(start_after) + 1

    pagina = productos[inicio : inicio + limit]
    items = [{k: v for k, v in p.items() if not k.startswith("_")} for p in pagina]
    tiene_mas = inicio + limit < len(productos)

    return {
        "items": items,
        "next_cursor": items[-1]["id"] if tiene_mas and items else None,
    }


@router.get("/{producto_id}")
def obtener_producto(producto_id: str):
    doc = db.collection("productos").document(producto_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Joya no encontrada")
    data = doc.to_dict() or {}
    if not data.get("activo", True):
        raise HTTPException(status_code=404, detail="Joya no encontrada")
    return {"id": doc.id, **data}


@router.post("")
def crear_producto(producto: ProductoCreate, user=Depends(verificar_admin)):
    data = producto.model_dump()
    data["nombre_lower"] = (data.get("nombre") or "").lower()
    data["activo"] = True
    ahora = datetime.now(timezone.utc).isoformat()
    data["creadoEn"] = ahora
    data["actualizadoEn"] = ahora

    _, ref = db.collection("productos").add(data)
    return {"ok": True, "id": ref.id}


@router.patch("/{producto_id}")
def editar_producto(
    producto_id: str,
    producto: ProductoUpdate,
    user=Depends(verificar_admin),
):
    ref = db.collection("productos").document(producto_id)
    doc = ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Joya no encontrada")

    data = producto.model_dump(exclude_unset=True)

    if data.get("nombre"):
        data["nombre_lower"] = data["nombre"].lower()

    data["actualizadoEn"] = datetime.now(timezone.utc).isoformat()

    for k, v in list(data.items()):
        if v is None:
            data[k] = DELETE_FIELD

    ref.update(data)
    return {"ok": True, "actualizado": list(data.keys())}


@router.delete("/{producto_id}")
def eliminar_producto(producto_id: str, user=Depends(verificar_admin)):
    ref = db.collection("productos").document(producto_id)
    doc = ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Joya no encontrada")

    ref.update(
        {"activo": False, "eliminadoEn": datetime.now(timezone.utc).isoformat()}
    )
    return {"ok": True}