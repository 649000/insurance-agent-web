variable "name_prefix" {
  description = "Resource name prefix including environment."
  type        = string
}

variable "environment" {
  description = "Deployment environment (dev or prod)."
  type        = string
}

variable "firebase_project_id" {
  description = "Firebase project ID used as JWT issuer and audience."
  type        = string
}

variable "allowed_cors_origins" {
  description = "Allowed CORS origins for API Gateway."
  type        = list(string)
}

variable "lambda_package_path" {
  description = "Path to the built Python Lambda deployment zip archive."
  type        = string
}

variable "documents_bucket_arn" {
  description = "ARN of the policy documents S3 bucket."
  type        = string
}

variable "documents_bucket_name" {
  description = "Name of the policy documents S3 bucket."
  type        = string
}

variable "processing_queue_arn" {
  description = "ARN of the document processing SQS queue."
  type        = string
}

variable "processing_queue_url" {
  description = "URL of the document processing SQS queue."
  type        = string
}
