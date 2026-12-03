import os
from fastapi.middleware.cors import CORSMiddleware
from .routes import productos, config, upload
from fastapi import FastAPI, Response

app = FastAPI(title="API Joyería")

origenes_extra = [
    o.strip().rstrip("/")
    for o in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if o.strip()
]

allow_origins = list(
    dict.fromkeys(
        [
            "http://localhost:3000",
            "https://joyeria-suarez.netlify.app",
            "https://suarezjoyeros925.com",
            "https://www.suarezjoyeros925.com",
            *origenes_extra,
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(productos.router, prefix="/api/productos", tags=["Productos"])
app.include_router(config.router)


@app.get("/")
def read_root():
    return {"mensaje": "¡Backend de joyería funcionando!"}

@app.head("/")
def root_head():
    return Response(status_code=200)