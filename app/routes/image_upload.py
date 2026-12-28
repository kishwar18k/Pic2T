from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from starlette.concurrency import run_in_threadpool
from PIL import Image, UnidentifiedImageError
from io import BytesIO
from datetime import datetime, timezone

from services.ocr_service import extract_text_from_image
from database import quotes_collection


router = APIRouter(prefix="/api/v1/quotes",
                   tags=["Upload images"])

MAX_FILE_SIZE = 5 * 1024 * 1024
ALLOWED_FORMATES = {"JPEG", "PNG", "WEBP"}


@router.post("/upload-images")
async def upload_images(
    file: UploadFile=File(...)
):

    # Read images
    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code= 400,
            detail="Please upload an image"
        )

    # validate size
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image must be less than 5 MB."
        )

    # validate image format
    try:

        image = Image.open(BytesIO(image_bytes))

        if image.format not in ALLOWED_FORMATES:
            raise HTTPException(
                status_code=400,
                detail="Unsupported image formate"
            )
        
        image.verify()

    except (UnidentifiedImageError, OSError):

        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    # 4. Extract text
    try:
        extracted_text = await run_in_threadpool(
            extract_text_from_image,
            image_bytes
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="OCR processing failed"
        )

    if not extracted_text:
        raise HTTPException(
            status_code=422,
            detail="No readable text found"
        )

    # Preaper MongoDB document
    quote_data = {
        "quote": extracted_text,
        "category":"none",
        "source":"image upload",
        "created_at":datetime.now(timezone.utc)
    }

    # Save Quote
    try:
        result = await quotes_collection.insert_one(quote_data)


    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to save quote"
        )

    # return response
    return{
        "success": True,
        "message": "Quote extracted and saved successfully"
    }





