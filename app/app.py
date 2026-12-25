from fastapi import FastAPI, Request
from routes.quotes_routes import router as quotes_routes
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

@app.get("/")
async def root(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
    )

