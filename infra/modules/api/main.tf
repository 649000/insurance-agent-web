data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "api_lambda" {
  name               = "${var.name_prefix}-api-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy_attachment" "api_lambda_basic" {
  role       = aws_iam_role.api_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "api_lambda_s3" {
  statement {
    sid     = "AllowPresignedUploadAndRead"
    effect  = "Allow"
    actions = ["s3:PutObject", "s3:GetObject"]
    resources = [
      "${var.documents_bucket_arn}/uploads/*"
    ]
  }
}

resource "aws_iam_role_policy" "api_lambda_s3" {
  name   = "${var.name_prefix}-api-lambda-s3"
  role   = aws_iam_role.api_lambda.id
  policy = data.aws_iam_policy_document.api_lambda_s3.json
}

resource "aws_iam_role" "worker_lambda" {
  name               = "${var.name_prefix}-worker-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy_attachment" "worker_lambda_basic" {
  role       = aws_iam_role.worker_lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "worker_lambda_access" {
  statement {
    sid       = "AllowS3DocumentRead"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${var.documents_bucket_arn}/uploads/*"]
  }

  statement {
    sid    = "AllowSQSConsume"
    effect = "Allow"
    actions = [
      "sqs:ReceiveMessage",
      "sqs:DeleteMessage",
      "sqs:GetQueueAttributes"
    ]
    resources = [var.processing_queue_arn]
  }
}

resource "aws_iam_role_policy" "worker_lambda_access" {
  name   = "${var.name_prefix}-worker-lambda-access"
  role   = aws_iam_role.worker_lambda.id
  policy = data.aws_iam_policy_document.worker_lambda_access.json
}

resource "aws_lambda_function" "analyze_coverage_gap" {
  function_name    = "${var.name_prefix}-analyze-coverage-gap"
  role             = aws_iam_role.api_lambda.arn
  handler          = "lambda_handlers.analyze_coverage_gap_handler"
  runtime          = "python3.13"
  architectures    = ["arm64"]
  filename         = var.lambda_package_path
  source_code_hash = fileexists(var.lambda_package_path) ? filebase64sha256(var.lambda_package_path) : null
  timeout          = 30
  memory_size      = 256

  environment {
    variables = {
      ENVIRONMENT = var.environment
    }
  }
}

resource "aws_lambda_function" "create_upload_url" {
  function_name    = "${var.name_prefix}-create-upload-url"
  role             = aws_iam_role.api_lambda.arn
  handler          = "lambda_handlers.create_upload_url_handler"
  runtime          = "python3.13"
  architectures    = ["arm64"]
  filename         = var.lambda_package_path
  source_code_hash = fileexists(var.lambda_package_path) ? filebase64sha256(var.lambda_package_path) : null
  timeout          = 15
  memory_size      = 256

  environment {
    variables = {
      ENVIRONMENT           = var.environment
      DOCUMENTS_BUCKET_NAME = var.documents_bucket_name
    }
  }
}

resource "aws_lambda_function" "document_processor" {
  function_name                  = "${var.name_prefix}-document-processor"
  role                           = aws_iam_role.worker_lambda.arn
  handler                        = "lambda_handlers.process_document_sqs_handler"
  runtime                        = "python3.13"
  architectures                  = ["arm64"]
  filename                       = var.lambda_package_path
  source_code_hash               = fileexists(var.lambda_package_path) ? filebase64sha256(var.lambda_package_path) : null
  timeout                        = 120
  memory_size                    = 512
  reserved_concurrent_executions = 5

  environment {
    variables = {
      ENVIRONMENT           = var.environment
      DOCUMENTS_BUCKET_NAME = var.documents_bucket_name
    }
  }
}

resource "aws_lambda_event_source_mapping" "document_processor_sqs" {
  event_source_arn = var.processing_queue_arn
  function_name    = aws_lambda_function.document_processor.arn
  batch_size       = 1
}

resource "aws_apigatewayv2_api" "http" {
  name          = "${var.name_prefix}-http-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = var.allowed_cors_origins
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_headers = ["Authorization", "Content-Type"]
    max_age       = 300
  }
}

resource "aws_apigatewayv2_authorizer" "firebase_jwt" {
  api_id           = aws_apigatewayv2_api.http.id
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]
  name             = "${var.name_prefix}-firebase-jwt"

  jwt_configuration {
    audience = [var.firebase_project_id]
    issuer   = "https://securetoken.google.com/${var.firebase_project_id}"
  }
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.http.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_apigatewayv2_integration" "analyze_coverage_gap" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.analyze_coverage_gap.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "analyze_coverage_gap" {
  api_id             = aws_apigatewayv2_api.http.id
  route_key          = "POST /coverage/analyze"
  target             = "integrations/${aws_apigatewayv2_integration.analyze_coverage_gap.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.firebase_jwt.id
}

resource "aws_lambda_permission" "apigw_analyze_coverage_gap" {
  statement_id  = "AllowAPIGatewayInvokeAnalyze"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.analyze_coverage_gap.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}

resource "aws_apigatewayv2_integration" "create_upload_url" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.create_upload_url.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "create_upload_url" {
  api_id             = aws_apigatewayv2_api.http.id
  route_key          = "POST /documents/upload-url"
  target             = "integrations/${aws_apigatewayv2_integration.create_upload_url.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.firebase_jwt.id
}

resource "aws_lambda_permission" "apigw_create_upload_url" {
  statement_id  = "AllowAPIGatewayInvokeUploadUrl"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.create_upload_url.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}
