from typing import Literal

from pydantic import BaseModel, Field

AllowedContentType = Literal["application/pdf", "image/png", "image/jpeg"]


class UploadUrlRequest(BaseModel):
    filename: str = Field(
        ...,
        min_length=1,
        max_length=120,
        description="Original document filename",
    )
    content_type: AllowedContentType = Field(
        default="application/pdf",
        description="MIME type of the policy document",
    )


class UploadUrlResponse(BaseModel):
    upload_url: str
    object_key: str
    expires_in_seconds: int
