from pydantic import BaseModel
from typing import Optional, List


class ProductoBase(BaseModel):
    nombre: str
    descripcion_corta: str
    descripcion_larga: Optional[str] = None
    precio: float
    material: str
    peso_gramos: Optional[float] = None
    categoria: str    
    subcategoria: Optional[str] = None  # <-- AGREGAR ESTO
    stock: int = 1
    estado: str = "disponible"
    imagenes: List[str] = []
    destacado: bool = False
    incluir_politica_compra: bool = False
    politica_compra: Optional[str] = None


class ProductoCreate(ProductoBase):
    pass


class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion_corta: Optional[str] = None
    descripcion_larga: Optional[str] = None
    precio: Optional[float] = None
    material: Optional[str] = None
    peso_gramos: Optional[float] = None
    categoria: Optional[str] = None
    subcategoria: Optional[str] = None
    stock: Optional[int] = None
    estado: Optional[str] = None
    imagenes: Optional[List[str]] = None
    destacado: Optional[bool] = None
    incluir_politica_compra: Optional[bool] = None
    politica_compra: Optional[str] = None