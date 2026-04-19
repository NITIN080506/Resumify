from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from .api.routes import router
except ImportError:
    from api.routes import router

app = FastAPI(title="Resumify ATS Analyzer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.get("/")
def root():
    return {"message": "API is running"}