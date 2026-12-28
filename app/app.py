from fastapi import FastAPI, Request
from routes.quote import router as quotes_routes
from routes.image_upload import router as image_upload
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="pic2t backend api"
)

# static files configuration
app.mount("/static", StaticFiles(directory="static"), name="static")

# Templates configuration
templates = Jinja2Templates(directory="templates")

# add api routes
app.include_router(quotes_routes)
app.include_router(image_upload)

@app.get("/")
async def root(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
    )

@app.get("/health")
async def health():
    return {"status": "running"}

