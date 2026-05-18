from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

database_uri = settings.SQLALCHEMY_DATABASE_URI

engine_options = {"pool_pre_ping": True}
if database_uri.startswith("sqlite"):
    engine_options["connect_args"] = {"check_same_thread": False}
else:
    engine_options.update(
        {
            "pool_size": 20,
            "max_overflow": 10,
            "isolation_level": "READ COMMITTED",
        }
    )

engine = create_engine(database_uri, **engine_options)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
