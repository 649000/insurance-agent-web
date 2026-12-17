locals {
  name_prefix = "insurance-agent-${var.environment}"
  cors_origins = distinct(concat(
    ["https://${module.hosting.cloudfront_domain_name}"],
    var.allowed_cors_origins
  ))
}

module "hosting" {
  source = "./modules/hosting"

  name_prefix    = local.name_prefix
  aws_account_id = var.aws_account_id
}

module "documents" {
  source = "./modules/documents"

  name_prefix          = local.name_prefix
  aws_account_id       = var.aws_account_id
  allowed_cors_origins = local.cors_origins
}

module "api" {
  source = "./modules/api"

  name_prefix           = local.name_prefix
  environment           = var.environment
  firebase_project_id   = var.firebase_project_id
  allowed_cors_origins  = local.cors_origins
  lambda_package_path   = var.lambda_package_path
  documents_bucket_arn  = module.documents.bucket_arn
  documents_bucket_name = module.documents.bucket_name
  processing_queue_arn  = module.documents.queue_arn
  processing_queue_url  = module.documents.queue_url
}
