output "api_endpoint" {
  description = "Base HTTPS URL for the API Gateway HTTP API."
  value       = module.api.api_endpoint
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name for the static web app."
  value       = module.hosting.cloudfront_domain_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for cache invalidation."
  value       = module.hosting.cloudfront_distribution_id
}

output "hosting_bucket_name" {
  description = "Private S3 bucket backing CloudFront static hosting."
  value       = module.hosting.bucket_name
}

output "documents_bucket_name" {
  description = "Private S3 bucket for encrypted policy documents."
  value       = module.documents.bucket_name
}

output "document_processing_queue_url" {
  description = "SQS queue URL for asynchronous policy document processing."
  value       = module.documents.queue_url
}
