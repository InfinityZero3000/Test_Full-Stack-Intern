from fastapi import APIRouter
from app.api.endpoints import auth, packages, credits, transactions, tools, users, features

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(packages.router, prefix="/packages", tags=["packages"])
api_router.include_router(features.router, prefix="/features", tags=["features"])
api_router.include_router(credits.router, prefix="/credits", tags=["credits"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
api_router.include_router(tools.router, prefix="/tools", tags=["tools"])
