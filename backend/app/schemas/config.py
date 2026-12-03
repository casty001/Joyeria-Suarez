from pydantic import BaseModel, Field
from typing import List, Optional


class BloqueEditorial(BaseModel):
    titulo: str = ""
    texto: str = ""
    imagen_url: Optional[str] = None


class ValorMarca(BaseModel):
    titulo: str = ""
    descripcion: str = ""


class QuienesSomosConfig(BaseModel):
    subtitulo: str = "Nuestra Esencia"
    titulo: str = "Artesanía, confianza y elegancia atemporal"
    intro: str = (
        "En Joyería Suárez seleccionamos y elaboramos piezas pensadas para "
        "acompañar momentos inolvidables con acabados impecables."
    )
    imagen_principal: Optional[str] = None
    bloques: List[BloqueEditorial] = Field(
        default_factory=lambda: [
            BloqueEditorial(
                titulo="Selección y detalle en cada pieza",
                texto="Trabajamos con materiales nobles y estándares rigurosos para garantizar brillo, resistencia y comodidad.",
            ),
            BloqueEditorial(
                titulo="Asesoría cercana y personalizada",
                texto="Te acompañamos en la elección de la joya ideal para regalos, compromisos o uso diario.",
            ),
        ]
    )
    valores: List[ValorMarca] = Field(
        default_factory=lambda: [
            ValorMarca(
                titulo="Autenticidad",
                descripcion="Materiales verificados y transparencia en cada especificación.",
            ),
            ValorMarca(
                titulo="Detalle",
                descripcion="Acabados cuidados pensados para perdurar en el tiempo.",
            ),
            ValorMarca(
                titulo="Confianza",
                descripcion="Atención directa y respaldo en cada entrega.",
            ),
        ]
    )


class HitoHistoria(BaseModel):
    anio: str = ""
    titulo: str = ""
    descripcion: str = ""
    imagen_url: Optional[str] = None


class HistoriaConfig(BaseModel):
    subtitulo: str = "Nuestro Legado"
    titulo: str = "Una historia forjada con dedicación"
    intro: str = (
        "Cada etapa de nuestro recorrido refleja el respeto por el oficio "
        "joyero y la cercanía con quienes nos eligen."
    )
    hitos: List[HitoHistoria] = Field(
        default_factory=lambda: [
            HitoHistoria(
                anio="Los inicios",
                titulo="Nace una pasión por la joyería",
                descripcion="Comenzamos con el propósito de acercar piezas clásicas y significativas a cada familia.",
            ),
            HitoHistoria(
                anio="Consolidación",
                titulo="Tradición y reconocimiento",
                descripcion="Ampliamos nuestras colecciones de cadenas, anillos y dijes manteniendo el trato personalizado.",
            ),
            HitoHistoria(
                anio="Hoy",
                titulo="Elegancia al alcance de un clic",
                descripcion="Unimos nuestra experiencia tradicional con un catálogo digital ágil y atención directa.",
            ),
        ]
    )

class ConfiguracionBase(BaseModel):
    banner_titulo: str = "Joyería Suárez"
    logo_titulo_url: Optional[str] = None
    banner_subtitulo: str = "De tradición y elegancia"
    banner_imagen_url: Optional[str] = None
    banner_opacidad: int = 85
    banner_mostrar_texto: bool = False
    banner_logo_png_url: Optional[str] = None
    whatsapp_numero: str = "573000000000"
    direccion: str = "Manizales, Caldas, Colombia"
    footer_descripcion: str = "Tradición joyera y elegancia atemporal en cada pieza."
    footer_horario: str = "Lunes a Sábado · 9:00 AM – 6:30 PM"
    footer_copyright: str = "© 2026 Joyería Suárez. Todos los derechos reservados."
    quienes_somos: QuienesSomosConfig = Field(default_factory=QuienesSomosConfig)
    historia: HistoriaConfig = Field(default_factory=HistoriaConfig)
    seccion_imagen_url: Optional[str] = None
    seccion_exclusividad_activa: bool = True
    seccion_exclusividad_badge: str = "✦ Edición limitada"
    seccion_exclusividad_titulo: str = (
        "Recuerda que todos nuestros productos son de únicas referencias, "
        "unidades exclusivas por colección."
    )
    seccion_exclusividad_texto: str = (
        "Recuerda que todos nuestros diseños no están en nuestra página. "
        "Pregunta por más información aquí."
    )
    seccion_exclusividad_cta: str = "Escribir por WhatsApp"


class ConfiguracionUpdate(BaseModel):
    banner_titulo: Optional[str] = None
    logo_titulo_url: Optional[str] = None
    banner_subtitulo: Optional[str] = None
    banner_imagen_url: Optional[str] = None
    banner_opacidad: Optional[int] = None
    banner_mostrar_texto: Optional[bool] = None
    banner_logo_png_url: Optional[str] = None
    whatsapp_numero: Optional[str] = None
    direccion: Optional[str] = None
    footer_descripcion: Optional[str] = None
    footer_horario: Optional[str] = None
    footer_copyright: Optional[str] = None
    quienes_somos: Optional[QuienesSomosConfig] = None
    historia: Optional[HistoriaConfig] = None
    seccion_imagen_url: Optional[str] = None
    seccion_exclusividad_activa: Optional[bool] = None
    seccion_exclusividad_badge: Optional[str] = None
    seccion_exclusividad_titulo: Optional[str] = None
    seccion_exclusividad_texto: Optional[str] = None
    seccion_exclusividad_cta: Optional[str] = None
    pulseras_placa_subcategoria_label: str = "Pulseras con placa"
    pulseras_personalizar_label: str = "Texto para personalizar (grabado en placa)"
    pulseras_personalizar_placeholder: str = "Ej: Valentina · 14/02/2026 o inicial..."
    pulseras_personalizar_ayuda: str = (
        "Escribe el nombre, fecha o frase y al elegir una pieza se enviará "
        "en tu mensaje de WhatsApp."
    )
    pulseras_personalizar_cta: str = "Pedir personalizada por WhatsApp"