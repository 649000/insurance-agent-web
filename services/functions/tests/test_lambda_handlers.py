import json

from lambda_handlers import (
    analyze_coverage_gap_handler,
    create_upload_url_handler,
    process_document_sqs_handler,
)


def _http_event(body: dict | str | None, user_id: str | None = "firebase-uid-123") -> dict:
    claims = {"sub": user_id} if user_id else {}
    return {
        "requestContext": {
            "authorizer": {
                "jwt": {
                    "claims": claims,
                }
            }
        },
        "body": json.dumps(body) if isinstance(body, dict) else body,
    }


def test_analyze_coverage_gap_handler_success():
    event = _http_event(
        {
            "profile_id": "a0000000-0000-0000-0000-000000000001",
            "monthly_income": 6000.0,
        }
    )

    res = analyze_coverage_gap_handler(event)

    assert res["statusCode"] == 200
    payload = json.loads(res["body"])
    assert payload["profile_id"] == "a0000000-0000-0000-0000-000000000001"
    assert payload["currency"] == "SGD"
    assert len(payload["items"]) == 5


def test_analyze_coverage_gap_handler_unauthenticated():
    event = _http_event({"profile_id": "a0000000-0000-0000-0000-000000000001"}, user_id=None)

    res = analyze_coverage_gap_handler(event)

    assert res["statusCode"] == 401


def test_analyze_coverage_gap_handler_invalid_payload():
    event = _http_event({"monthly_income": -100})

    res = analyze_coverage_gap_handler(event)

    assert res["statusCode"] == 400


def test_create_upload_url_handler_success(monkeypatch, mocker):
    monkeypatch.setenv("DOCUMENTS_BUCKET_NAME", "insurance-agent-dev-documents-108393289788")
    mock_s3 = mocker.MagicMock()
    mock_s3.generate_presigned_url.return_value = "https://example-s3-presigned-url"
    mocker.patch("lambda_handlers.boto3.client", return_value=mock_s3)

    event = _http_event({"filename": "../my policy (2026).pdf", "content_type": "application/pdf"})
    res = create_upload_url_handler(event)

    assert res["statusCode"] == 200
    payload = json.loads(res["body"])
    assert payload["upload_url"] == "https://example-s3-presigned-url"
    assert payload["object_key"].startswith("uploads/firebase-uid-123/")
    assert payload["object_key"].endswith("my_policy_2026_.pdf")
    assert payload["expires_in_seconds"] == 300


def test_create_upload_url_handler_rejects_invalid_content_type(monkeypatch):
    monkeypatch.setenv("DOCUMENTS_BUCKET_NAME", "insurance-agent-dev-documents-108393289788")
    event = _http_event({"filename": "script.exe", "content_type": "application/x-msdownload"})

    res = create_upload_url_handler(event)

    assert res["statusCode"] == 400


def test_create_upload_url_handler_unauthenticated():
    event = _http_event({"filename": "policy.pdf"}, user_id=None)

    res = create_upload_url_handler(event)

    assert res["statusCode"] == 401


def test_process_document_sqs_handler():
    sqs_event = {
        "Records": [
            {
                "body": json.dumps(
                    {
                        "Records": [
                            {"s3": {"object": {"key": "uploads/uid-1/policy.pdf"}}},
                        ]
                    }
                )
            }
        ]
    }

    res = process_document_sqs_handler(sqs_event)

    assert res == {"processed": 1}
