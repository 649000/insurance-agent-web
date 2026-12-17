## Context

See `proposal.md` for motivation and scope. Currently the repository has minimal Firebase Cloud Functions wiring (`services/functions/src/main.py`), `firebase.json` hosting headers, `storage.rules`, and `.github/workflows/deploy-dev.yml` deploying to Firebase `insurance-agent-e9cbe`, while domain logic (`services/functions/src/domain/policy_calculator.py` and `schemas/gap_analysis.py`) is pure Python 3.13 + Pydantic v2. Local AWS CLI is configured for account `108393289788` (`ap-southeast-1`) and `Terraform v1.14.7` is installed.

## Goals / Non-Goals

**Goals:**
- Provision all backend compute, API routing, document storage, async queues, and static web hosting in AWS `ap-southeast-1` using Terraform (`>= 1.10`) with an S3 remote state backend (`use_lockfile = true`).
- Keep **Firebase Auth** (Email/Password, Google Sign-In, TOTP MFA) and **Supabase PostgreSQL + RLS** (`auth.firebase_uid()`, portable schema) unchanged.
- Support isolated `dev` and `prod` environments via separate Terraform `.tfbackend` / `.tfvars` files and GitHub Actions Environments using OIDC (`aws-actions/configure-aws-credentials`).
- Maintain 100% hermetic offline PR CI (`ci.yml`), mobile-first UI layouts, and strict PDPA compliance (no NRIC/FIN fields, `ap-southeast-1` residency).

**Non-Goals:**
- Migrating away from Firebase Auth or Supabase PostgreSQL in this change (handled later if/when DB scale requires it).
- Implementing the AI PDF extraction or Q&A feature endpoints themselves (this change establishes the serverless infrastructure, queue, and CI/CD foundation).

## Decisions

1. **Terraform with S3 Native Locking (`use_lockfile = true`) over HCP Terraform or DynamoDB**:
   - Terraform `1.14.7` supports native S3 lockfiles, eliminating the need for a DynamoDB lock table.
   - Running Terraform directly in GitHub Actions with an S3 backend in `ap-southeast-1` avoids HCP Terraform remote-runner queue delays and keeps state inside the AWS account.
   - *Alternative considered*: HCP Terraform remote execution (slower CI, separate SaaS) or AWS SAM/CDK (user prefers Terraform).

2. **API Gateway HTTP API + Firebase JWT Authorizer over Lambda-side `firebase-admin` verification**:
   - HTTP API's built-in JWT Authorizer validates `https://securetoken.google.com/<firebase-project-id>` tokens before Lambda is invoked, saving cold-start time, dependency weight, and invocation cost on unauthenticated requests.
   - Lambda receives `event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]` directly.

3. **S3 + SQS (with DLQ) for Policy Document Pipeline**:
   - Frontend uploads directly to S3 via short-lived presigned `PUT` URLs (never through API Gateway's payload limit), and S3 ObjectCreated notifications enqueue jobs to SQS with reserved Lambda concurrency to bound downstream LLM rate limits and costs.

4. **GitHub Actions OIDC over Static IAM Access Keys**:
   - `deploy-dev.yml` and `deploy-prod.yml` assume environment-scoped IAM roles (`AWS_ROLE_ARN` per GitHub Environment) via OIDC, avoiding long-lived `AWS_ACCESS_KEY_ID` secrets.

5. **Supabase RLS & Mobile-First Continuity**:
   - Existing Supabase RLS policies (`profiles`, `policies` keyed on `auth.firebase_uid()`) remain the authorisation boundary for client-side reads; `apps/web` continues to enforce mobile-first responsive layouts and `output: 'export'`.

## Risks / Trade-offs

- **One-time S3 state bucket bootstrap** → Terraform cannot create the S3 bucket that stores its own state; mitigate with a documented, idempotent `infra/bootstrap/` script or one-time AWS CLI creation before first `terraform init`.
- **Cold starts on Python Lambda** → Keep Lambda packages lean (`uv` export of runtime dependencies only, no heavy `firebase-admin` needed when using API Gateway JWT Authorizer) and use `arm64` (Graviton2) runtime for better price/performance.
- **CloudFront invalidation & cache staleness on static deploys** → Run `aws s3 sync --delete` followed by `aws cloudfront create-invalidation --paths "/*"` in `deploy-dev.yml` and `deploy-prod.yml`.
- **Single AWS account (`108393289788`) initially** → Prefix all resources with `var.environment` (`dev` / `prod`) and separate state keys (`dev/terraform.tfstate`, `prod/terraform.tfstate`) so a separate `prod` AWS account can be swapped in later via `prod.tfbackend` and `prod` OIDC role.

## Migration Plan

1. Bootstrap the S3 Terraform state bucket in `ap-southeast-1` (account `108393289788`) and configure GitHub OIDC provider + `dev` IAM role.
2. Add `infra/` Terraform modules, `envs/dev.*` and `envs/prod.*` configs, and adapt `services/functions/` for AWS Lambda.
3. Update `apps/web/` client calls (`NEXT_PUBLIC_API_URL` fetch + presigned S3 upload) while keeping `firebase/auth` and `supabase-js`.
4. Update `.github/workflows/ci.yml`, `deploy-dev.yml`, add `deploy-prod.yml`, and update `AGENTS.md` + `openspec/config.yaml`.
5. Remove `firebase.json` hosting/functions/storage sections and `storage.rules` once `dev` deployment on AWS is verified.
