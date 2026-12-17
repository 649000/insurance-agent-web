"""AWS Lambda handlers for API Gateway HTTP API v2 and SQS document events."""

import json
import os
import re
import sys
import uuid
from typing import Any

import boto3
from pydantic import ValidationError

SRC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "src"))
if SRC_DIR not in sys.path:
    sys.path.insert(0, SRC_DIR)

from src.domain.policy_calculator import calculate_coverage_gap  # noqa: E402
from src.schemas.document_upload import UploadUrlRequest, UploadUrlResponse  # noqa: E402
from src.schemas.gap_analysis import CoverageGapRequest  # noqa: E402

_SAFE_FILENAME_RE = re.compile(r"[^A-Za-z0-9._-]+")
_UPLOAD_URL_TTL_SECONDS = 300


def _json_response(status_code: int, body: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body),
    }


def _extract_user_id(event: dict[str, Any]) -> str | None:
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    sub = claims.get("sub")
    return str(sub) if sub else None


def _parse_json_body(event: dict[str, Any]) -> dict[str, Any]:
    raw_body = event.get("body") or "{}"
    parsed = json.loads(raw_body)
    if not isinstance(parsed, dict):
        raise ValueError("Request body must be a JSON object.")
    return parsed


def _sanitise_filename(filename: str) -> str:
    base = os.path.basename(filename).strip()
    cleaned = _SAFE_FILENAME_RE.sub("_", base).strip("._")
    return cleaned or "policy.pdf"


def analyze_coverage_gap_handler(event: dict[str, Any], _context: Any = None) -> dict[str, Any]:
    """Calculate Singapore insurance coverage gap analysis for an authenticated user."""
    user_id = _extract_user_id(event)
    if not user_id:
        return _json_response(401, {"error": "User must be authenticated."})

    try:
        payload = _parse_json_body(event)
        data = CoverageGapRequest.model_validate(payload)
    except (json.JSONDecodeError, ValueError, ValidationError) as exc:
        return _json_response(400, {"error": f"Invalid request data: {exc}"})

    result = calculate_coverage_gap(
        profile_id=data.profile_id,
        policies=[],
        monthly_income=data.monthly_income or 5000.0,
    )
    return _json_response(200, result.model_dump())


def create_upload_url_handler(event: dict[str, Any], _context: Any = None) -> dict[str, Any]:
    """Generate a short-lived S3 presigned PUT URL scoped to the authenticated user's prefix."""
    user_id = _extract_user_id(event)
    if not user_id:
        return _json_response(401, {"error": "User must be authenticated."})

    bucket_name = os.environ.get("DOCUMENTS_BUCKET_NAME", "")
    if not bucket_name:
        return _json_response(500, {"error": "Document storage bucket is not configured."})

    try:
        payload = _parse_json_body(event)
        data = UploadUrlRequest.model_validate(payload)
    except (json.JSONDecodeError, ValueError, ValidationError) as exc:
        return _json_response(400, {"error": f"Invalid request data: {exc}"})

    safe_name = _sanitise_filename(data.filename)
    object_key = f"uploads/{user_id}/{uuid.uuid4()}-{safe_name}"

    s3_client = boto3.client("s3")
    upload_url = s3_client.generate_presigned_url(
        ClientMethod="put_object",
        Params={
            "Bucket": bucket_name,
            "Key": object_key,
            "ContentType": data.content_type,
        },
        ExpiresIn=_UPLOAD_URL_TTL_SECONDS,
    )

    response = UploadUrlResponse(
        upload_url=upload_url,
        object_key=object_key,
        expires_in_seconds=_UPLOAD_URL_TTL_SECONDS,
    )
    return _json_response(200, response.model_dump())


def process_document_sqs_handler(event: dict[str, Any], _context: Any = None) -> dict[str, Any]:
    """Process S3 ObjectCreated notifications delivered via SQS."""
    records = event.get("Records", [])
    processed = 0

    for record in records:
        body = json.loads(record.get("body", "{}"))
        for s3_record in body.get("Records", []):
            key = s3_record.get("s3", {}).get("object", {}).get("key")
            if key:
                processed += 1

    return {"processed": processed}
