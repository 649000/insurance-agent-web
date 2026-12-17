variable "name_prefix" {
  description = "Resource name prefix including environment."
  type        = string
}

variable "aws_account_id" {
  description = "AWS account ID for globally unique S3 bucket naming."
  type        = string
}
