output "bucket_name" {
  value = aws_s3_bucket.documents.id
}

output "bucket_arn" {
  value = aws_s3_bucket.documents.arn
}

output "queue_arn" {
  value = aws_sqs_queue.processing.arn
}

output "queue_url" {
  value = aws_sqs_queue.processing.id
}
