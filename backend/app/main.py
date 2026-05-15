from fastapi import FastAPI

app = FastAPI(title="SaaS Credits API")

@app.get("/")
def read_root():
    return {"message": "Welcome to SaaS Credits API"}
