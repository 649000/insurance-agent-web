variable "environment" {
  description = "Deployment environment name (dev or prod)."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be either 'dev' or 'prod'."
  }
}

variable "aws_region" {
  description = "AWS region for all resources (Singapore)."
  type        = string
  default     = "ap-southeast-1"
}

variable "aws_account_id" {
  description = "Target AWS account ID used for globally unique bucket naming."
  type        = string
}

variable "firebase_project_id" {
  description = "Firebase project ID used as JWT issuer and audience."
  type        = string
}

variable "allowed_cors_origins" {
  description = "Additional CORS origins allowed by API Gateway and S3 presigned uploads."
  type        = list(string)
  default     = []
}

variable "lambda_package_path" {
  description = "Path to the built Python Lambda deployment zip archive."
  type        = string
  default     = "../services/functions/dist/lambda.zip"
}
