## 1. AWS State Bootstrap & OIDC Setup

- [x] 1.1 Create the encrypted, versioned S3 Terraform state bucket in `ap-southeast-1` (AWS account `108393289788`) with public access blocked and verify with `aws s3api head-bucket` and `get-bucket-versioning`
- [x] 1.2 Configure GitHub Actions OIDC identity provider and `dev` deployment IAM role in AWS IAM, and verify the role trust policy scopes to this repository's `dev` environment

## 2. Terraform Infrastructure (`infra/`)

- [x] 2.1 Scaffold `infra/` Terraform root configuration (`providers.tf`, `backend.tf` with `use_lockfile = true`, `variables.tf`, `outputs.tf`) and `envs/dev.tfbackend`, `envs/dev.tfvars`, `envs/prod.tfbackend`, `envs/prod.tfvars`; verify `terraform fmt -check -recursive` and `terraform init -backend=false && terraform validate` pass
- [x] 2.2 Add Terraform module for static frontend hosting (private S3 bucket, CloudFront OAC distribution, SPA 403/404 -> `/index.html` fallback, and security response headers policy for CSP/HSTS/X-Content-Type-Options/X-Frame-Options) and verify `terraform validate` passes
- [x] 2.3 Add Terraform module for encrypted policy document S3 bucket (`ap-southeast-1`, CORS for presigned uploads, lifecycle rules) and SQS queue + Dead-Letter Queue (DLQ) with S3 event notification; verify `terraform validate` passes
- [x] 2.4 Add Terraform module for API Gateway HTTP API with Firebase JWT Authorizer (`https://securetoken.google.com/<project_id>`) and Python 3.13 (`arm64`) Lambda functions with least-privilege IAM roles; verify `terraform validate` passes

## 3. Python Backend Migration (`services/functions/`)

- [x] 3.1 Replace Firebase `on_call` wrapper in `services/functions/` with AWS Lambda handler adapters (API Gateway HTTP API v2 event parsing, extracting `sub` from `requestContext.authorizer.jwt.claims`, Pydantic v2 validation) while preserving `domain/` and `schemas/`
- [x] 3.2 Update `services/functions/pyproject.toml` dependencies (remove `firebase-functions`, keep `pydantic` v2 and lightweight Lambda runtime deps) and add a Lambda packaging script (`uv` export)
- [x] 3.3 Update and expand `pytest` unit tests in `services/functions/tests/` for the Lambda handler adapters (valid JWT context, invalid payload, domain calculation) and verify `pytest` passes offline with >= 80% branch coverage on core logic

## 4. Frontend & Shared Client Updates (`apps/web/`)

- [x] 4.1 Update `apps/web/src/lib/` and feature services to call API Gateway (`NEXT_PUBLIC_API_URL`) using the Firebase Auth ID token (`Authorization: Bearer <token>`) and S3 presigned URLs instead of Firebase Functions/Storage SDKs; update `.env.example` with `NEXT_PUBLIC_API_URL`
- [x] 4.2 Verify `apps/web` static export (`pnpm build` -> `apps/web/out`), Vitest unit tests, and Playwright smoke tests pass hermetically offline

## 5. CI/CD & Documentation Updates

- [x] 5.1 Update `.github/workflows/ci.yml` to add `terraform fmt -check -recursive` and `terraform init -backend=false && terraform validate` alongside existing Supabase Docker, SAST, DAST, and Playwright checks
- [x] 5.2 Update `.github/workflows/deploy-dev.yml` to deploy via GitHub OIDC (`aws-actions/configure-aws-credentials`), `terraform apply` (`dev`), `aws s3 sync apps/web/out`, and CloudFront invalidation, while keeping `supabase db push`
- [x] 5.3 Add `.github/workflows/deploy-prod.yml` triggered on `main` with the `prod` GitHub Environment approval gate, `prod` OIDC role, `terraform apply` (`prod`), S3/CloudFront sync, and `supabase db push`
- [x] 5.4 Update `AGENTS.md` and `openspec/config.yaml` to reflect AWS Serverless + Terraform + Firebase Auth + Supabase PostgreSQL, and remove obsolete Firebase Hosting/Storage/Functions config (`firebase.json` hosting/functions/storage sections, `storage.rules`) once `dev` deployment is verified
