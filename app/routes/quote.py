from fastapi import APIRouter, HTTPException, status
from datetime import datetime, timezone
from bson import ObjectId

from database import quotes_collection
from schemas.quote_schema import QuoteCreate

router = APIRouter( 
    prefix="/api/v1/quotes",
    tags=["Quotes"]
)


#   
@router.post("/add-quote", status_code=status.HTTP_201_CREATED)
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
            "message": "Quote saved successfully!"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save quote: {str(e)}"
        )

# 
@router.get("/get-quotes")
async def get_quotes():

    try:
        cursor = quotes_collection.find().sort(
            "created_at", -1
        )

        total_count = await quotes_collection.count_documents({})

        print("Total documents in MongoDB:", total_count)

        quotes = []

        async for quote in cursor:

            quotes.append({
                "id": str(quote["_id"]),
                "quote": quote.get("quote"),
                "category": quote.get("category"),
                "source": quote.get("source"),
                "reel_link": quote.get("reel_link"),
                "created_at": quote.get("created_at")
            })

        return {
                "success": True,
                "total": len(quotes),
                "quotes": quotes
                }   

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to fetch quotes {e}"
        )