from fastapi import APIRouter, HTTPException, status
from datetime import datetime, timezone
from bson import ObjectId

from database import quotes_collection
from schemas.quote_schema import QuoteCreate

router = APIRouter(
    prefix="/api/v1/quotes",
    tags=["Quotes"]
)


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_quote(quote_data: QuoteCreate):

    try:
        quote = quote_data.model_dump()

        quote_document = {
            "quote": quote["quote"],
            "category": quote["category"],
            "source": quote["source"],
            "reel_link": quote["reel_link"],
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }

        result = await quotes_collection.insert_one(
            quote_document
        )

        return {
            "success": True,
            "message": "Quote saved successfully!",
            "quote": {
                "id": str(result.inserted_id),
                **quote_document
            }
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save quote: {str(e)}"
        )