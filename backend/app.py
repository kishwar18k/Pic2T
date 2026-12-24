from fastapi import FastAPI
from routes.addQuotes_routes import router 
app = FastAPI(
    title="pic2t backend api"
)

app.include_router(router)

@app.get("/")
def root():
    return{"message":"ok"}

