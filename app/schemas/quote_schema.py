from pydantic import BaseModel, Field, field_validator
from typing import Optional


class QuoteCreate(BaseModel):

    quote: str = Field(..., min_length=1, max_length=2000)
    category: str = Field(..., min_length=1)
    source: Optional[str] = None
    reel_link : Optional[str] = None

    @field_validator("quote", "category")
    @classmethod
    def clean_required_fields(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("source", "reel_link", mode="before")
    @classmethod
    def clean_optional_fields(cls, value):
        if value is None:
            return None

        value = str(value).strip()
        return value if value else None
    