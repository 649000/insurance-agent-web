## Why

The application needs event-driven asynchronous queues (SQS + Dead-Letter Queues) for AI-powered policy PDF extraction, token streaming for policy Q&A, and strict Singapore (`ap-southeast-1`) IAM/KMS trust boundaries. Migrating backend compute, document storage, and static hosting from Firebase to AWS Serverless (managed via Terraform with an S3 state backend) provides these capabilities while keeping **Firebase Auth** (identity decoupled from the database) and **Supabase PostgreSQL + RLS** (cost-effective relational storage with future portability).

## What Changes

- **Backend Compute**: Replace Firebase Cloud Functions (`on_call`) with **AWS Lambda (Python 3.13)** behind **API Gateway (HTTP API)** with a **Firebase JWT Authorizer**.
- **Document Storage & Async Pipeline**: Replace Firebase Storage (`storage.rules`) with **Amazon S3** (`ap-southeast-1`) using short-lived presigned URLs, plus **SQS** (with DLQ) for asynchronous PDF extraction and AI processing.
- **Frontend Hosting**: Replace Firebase Hosting (`firebase.json`) with **Amazon S3 + CloudFront** serving the static Next.js export (`apps/web/out`) with security headers (CSP, HSTS, X-Content-Type-Options).
- **Infrastructure as Code**: Add `infra/` using **Terraform** (`>= 1.10`) with an **S3 remote state backend** (`ap-southeast-1`, `use_lockfile = true`) supporting isolated `dev` and `prod` environments.
- **CI/CD Pipelines**: Update GitHub Actions (`ci.yml`, `deploy-dev.yml`, and new `deploy-prod.yml`) to validate Terraform, deploy AWS infrastructure and static assets via **GitHub OIDC**, and retain Supabase local/remote migrations.
- **Documentation & Standards**: Update `AGENTS.md` and `openspec/config.yaml` to reflect the AWS Serverless + Firebase Auth + Supabase PostgreSQL architecture.
- **BREAKING**: Clients calling backend mutations/analysis will transition from Firebase `httpsCallable` to authenticated HTTP requests against API Gateway using the Firebase ID token (`Authorization: Bearer <token>`).

## Capabilities

### New Capabilities
- `aws-serverless-infra`: Terraform-managed AWS infrastructure in `ap-southeast-1` (S3 remote state, API Gateway HTTP API + Firebase JWT Authorizer, Python 3.13 Lambda, S3 policy storage, SQS + DLQ, CloudFront static hosting, and multi-environment `dev`/`prod` isolation).

### Modified Capabilities
- `ci-cd-pipeline`: Replace Firebase Hosting/Storage/Functions deployment with Terraform + AWS OIDC deployment (`dev` and `prod` environments) and add Terraform formatting/validation checks to PR CI while retaining Supabase migration verification, SAST, DAST, and Playwright E2E tests.

## Impact

- **Shared types (`packages/shared`)**: No breaking schema changes; API request/response contracts remain validated via Zod v4 and Pydantic v2.
- **Supabase RLS (`supabase/`)**: Unchanged; continues using `auth.firebase_uid()` with Firebase Auth JWTs and remains portable for future DB migration.
- **Python backend (`services/functions/`)**: Replace `firebase-functions` entry points (`on_call`) with AWS Lambda handlers (API Gateway HTTP API v2 event + SQS event); core domain logic (`domain/`, `schemas/`) remains intact.
- **Frontend UI (`apps/web/`)**: Keep `firebase/auth` for authentication; remove Firebase Functions/Storage SDK usage in favour of `fetch` against `NEXT_PUBLIC_API_URL` and S3 presigned URLs.
- **PDPA Compliance**: Verified—no NRIC/FIN fields are introduced; all policy documents and state remain pinned to `ap-southeast-1` (Singapore) with encryption at rest, and NRIC/FIN redaction/masking continues before LLM processing.
