## ADDED Requirements

### Requirement: Terraform Formatting and Validation in CI
The continuous integration pipeline SHALL validate all Terraform configurations on every pull request and push without requiring live AWS credentials.

#### Scenario: Offline Terraform validation on PR
- **WHEN** a pull request is opened or updated targeting `develop` or `main`
- **THEN** GitHub Actions executes `terraform fmt -check -recursive` and `terraform init -backend=false && terraform validate` cleanly without AWS credentials

### Requirement: Production Continuous Deployment with Approval Gate
The continuous delivery pipeline SHALL deploy infrastructure, Lambda packages, static frontend assets, and Supabase migrations to the `prod` environment on `main` branch merges only after passing an explicit GitHub Environment approval gate.

#### Scenario: Approval-gated prod deployment
- **WHEN** a commit is merged to `main`
- **THEN** GitHub Actions pauses at the `prod` environment approval gate and, once approved, assumes the `prod` AWS OIDC role to apply Terraform, sync `apps/web/out` to S3, invalidate CloudFront, and push Supabase migrations

## MODIFIED Requirements

### Requirement: Non-Prod (SIT) Continuous Deployment Pipeline
The continuous delivery pipeline SHALL automatically deploy Terraform-managed AWS infrastructure (Lambda, API Gateway, S3, SQS, CloudFront) via GitHub OIDC, sync the static Next.js frontend to S3 with CloudFront invalidation, and apply database migrations to the SIT Supabase project (`llhzdoqqdndjdrqdzzuc`) whenever commits are merged to the `develop` branch.

#### Scenario: Automated deployment on develop branch merge
- **WHEN** a change is merged to `develop`
- **THEN** GitHub Actions assumes the `dev` AWS OIDC role, applies Terraform for `dev`, builds and syncs `apps/web/out` to the `dev` S3 hosting bucket with CloudFront invalidation, and applies database migrations to Supabase project `llhzdoqqdndjdrqdzzuc`
