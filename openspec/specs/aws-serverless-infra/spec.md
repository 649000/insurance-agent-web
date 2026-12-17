# aws-serverless-infra Specification

## Purpose

Provides Terraform-managed AWS serverless infrastructure in Singapore (`ap-southeast-1`) for backend compute, authenticated API routing, encrypted policy document storage, asynchronous AI processing queues, and static web hosting across isolated `dev` and `prod` environments.

## Requirements

### Requirement: Authenticated Serverless API Routing
The system SHALL expose backend business logic and mutations over HTTPS via an API Gateway HTTP API that validates Firebase Auth ID tokens using a JWT authorizer before invoking Python 3.13 Lambda handlers.

#### Scenario: Valid Firebase JWT invokes Lambda
- **WHEN** a client sends an HTTPS request to API Gateway with a valid Firebase Auth `Bearer` token
- **THEN** API Gateway validates the token signature, issuer, and audience, forwards the verified `sub` claim in the request context, and invokes the target Python Lambda function

#### Scenario: Missing or invalid JWT is rejected at gateway
- **WHEN** a client sends a request without an `Authorization` header or with an expired or invalid JWT
- **THEN** API Gateway rejects the request with HTTP `401 Unauthorized` without invoking Lambda

### Requirement: Encrypted Policy Document Storage and Asynchronous Processing
The system SHALL store uploaded policy documents in a private, encrypted S3 bucket in `ap-southeast-1` using short-lived presigned URLs, and route document processing events through an SQS queue with a Dead-Letter Queue (DLQ).

#### Scenario: Presigned upload and async queue dispatch
- **WHEN** an authenticated user requests a document upload URL
- **THEN** the backend issues a short-lived S3 presigned `PUT` URL scoped to the user's prefix, and upon upload S3 dispatches an event to SQS for asynchronous extraction

#### Scenario: Failed document processing moves to DLQ
- **WHEN** a document extraction Lambda fails repeatedly beyond the configured max receive count
- **THEN** SQS moves the message to the Dead-Letter Queue without losing the event or blocking other uploads

### Requirement: Static Frontend Hosting with Security Headers
The system SHALL serve the static Next.js export (`apps/web/out`) via Amazon CloudFront backed by a private S3 origin, enforcing SPA fallback routing and HTTP security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options).

#### Scenario: SPA route and security headers served
- **WHEN** a user navigates directly to a client-side route over HTTPS
- **THEN** CloudFront serves `/index.html` with HTTP `200` and includes the configured security response headers

### Requirement: Multi-Environment Infrastructure Isolation via S3 State
The system SHALL manage all AWS resources declaratively via Terraform using an encrypted, versioned S3 state backend in `ap-southeast-1` with native state locking (`use_lockfile = true`) and separate state keys for `dev` and `prod`.

#### Scenario: Isolated dev and prod Terraform state
- **WHEN** Terraform is initialized for `dev` or `prod` using its environment backend configuration
- **THEN** state is read from and locked in its dedicated S3 state key without affecting the other environment
