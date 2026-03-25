"""
Portfolio API - Production-Ready FastAPI Application
"""
import logging
import uuid
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text

from app.database import engine, Base
from app.routers import auth, public, admin
from app.auth import init_default_admin
from app.config import settings

# Configure structured logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

# Rate limiter instance
limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle management"""
    logger.info("Starting Portfolio API...")

    # Create database tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized")

    # Initialize default admin
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        init_default_admin(db)
        logger.info("Default admin initialized")
    except Exception as e:
        logger.error(f"Failed to initialize admin: {e}")
    finally:
        db.close()

    yield

    logger.info("Shutting down Portfolio API...")


app = FastAPI(
    title="Portfolio API",
    description="Backend API for Kamesh Dali Portfolio - Interview & Counseling Services",
    version="2.0.0",
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url="/api/redoc" if settings.DEBUG else None,
    lifespan=lifespan,
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# Production-grade CORS
def _get_cors_origins() -> list[str]:
    """Build CORS origins from settings + defaults"""
    origins = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]
    if settings.DEBUG:
        origins.append("http://127.0.0.1:5173")
    if settings.CORS_ORIGINS:
        origins.extend(
            [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
        )
    return origins


app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
    max_age=600,
)


@app.middleware("http")
async def add_request_id(request: Request, call_next):
    """Add unique request ID for tracing"""
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    request.state.request_id = request_id

    start_time = time.perf_counter()

    try:
        response = await call_next(request)

        duration = time.perf_counter() - start_time
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Response-Time"] = f"{duration:.3f}s"

        logger.info(
            f"request_id={request_id} | "
            f"method={request.method} | "
            f"path={request.url.path} | "
            f"status={response.status_code} | "
            f"duration={duration:.3f}s"
        )

        return response
    except Exception as e:
        logger.error(
            f"request_id={request_id} | "
            f"method={request.method} | "
            f"path={request.url.path} | "
            f"error={type(e).__name__}: {str(e)}"
        )
        raise


@app.middleware("http")
async def global_exception_handler(request: Request, call_next):
    """Global exception handler with structured error response"""
    try:
        return await call_next(request)
    except Exception as e:
        logger.exception(f"Unhandled exception: {e}")
        return JSONResponse(
            status_code=500,
            content={
                "error": "internal_server_error",
                "message": "An unexpected error occurred",
                "request_id": getattr(request.state, "request_id", None),
            },
        )


# Include routers
app.include_router(auth.router)
app.include_router(public.router)
app.include_router(admin.router)


@app.get("/")
def root():
    """Root endpoint"""
    return {
        "message": "Portfolio API v2.0.0",
        "documentation": "/api/docs"
        if settings.DEBUG
        else "Contact admin for API docs",
        "health": "/health",
    }


@app.get("/health")
def health_check():
    """Comprehensive health check with dependency status"""
    db_status = "healthy"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "version": "2.0.0",
        "dependencies": {
            "database": db_status,
            "api": "healthy",
        },
        "timestamp": time.time(),
    }
