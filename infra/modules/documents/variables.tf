variable "name_prefix" {
  description = "Resource name prefix including environment."
  type        = string
}

variable "aws_account_id" {
  description = "AWS account ID for globally unique S3 bucket naming."
  type        = string
}

variable "allowed_cors_origins" {
  description = "Allowed CORS origins for presigned browser uploads."
  type        = list(string)
}
