from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import publications

app = FastAPI(
    title="Atlas API",
    description="Knowledge Intelligence Platform",
    version="0.1.0",
)

# Permite que o frontend local acesse a API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(publications.router)


@app.get("/")
def root():
    return {"message": "Welcome to Atlas API", "status": "running"}


@app.get("/api/v1/health")
def health_check():
    return {"status": "healthy", "project": "Atlas", "version": "0.1.0"}
