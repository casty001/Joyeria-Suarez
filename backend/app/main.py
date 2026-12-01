from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import productos, config, upload

app = FastAPI(title="API Joyería")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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