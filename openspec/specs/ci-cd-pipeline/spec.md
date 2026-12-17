# ci-cd-pipeline Specification

## Purpose
Automates hermetic testing, static and dynamic application security testing (SAST/DAST), database migration verification, and continuous delivery to the non-prod (SIT) environment for the insurance portfolio tracker.

## Requirements

### Requirement: Automated Database Migration and RLS Validation
The continuous integration pipeline SHALL start a containerized Supabase instance, reset and apply all timestamped PostgreSQL migrations from scratch, and execute security linting to verify that all tables enforce Row Level Security without vulnerabilities.

#### Scenario: Successful migration reset and lint in CI
- **WHEN** pull requests or commits are pushed to `develop` or `main`
- **THEN** Supabase CLI starts a local PostgreSQL container, executes `supabase db reset` cleanly without errors, and runs `supabase db lint` confirming zero high-severity policy flaws

### Requirement: Static Application Security Testing (SAST)
The continuous integration pipeline SHALL run static security analysis across frontend TypeScript code, Python Cloud Functions, and package dependencies, failing the build on critical or high vulnerabilities.

#### Scenario: Code security and dependency audit
- **WHEN** CI runs on any pull request or push
- **THEN** Semgrep executes code security analysis, Python security analysis (Bandit/Ruff) runs on `services/functions`, and `pnpm audit` verifies no critical CVEs exist in dependencies

### Requirement: Dynamic Application Security Testing (DAST)
The continuous integration pipeline SHALL execute an automated OWASP ZAP baseline scan against a locally served production preview of the Next.js web application to identify missing security headers and common web vulnerabilities.

#### Scenario: OWASP ZAP baseline check
- **WHEN** CI builds and serves the Next.js application shell locally
- **THEN** OWASP ZAP baseline scanner audits `http://localhost:3000` and reports no missing critical security headers (Content Security Policy, X-Content-Type-Options, Strict-Transport-Security)

### Requirement: End-to-End Testing (Playwright)
The test suite SHALL execute headless browser end-to-end tests covering critical mobile and desktop user flows, running entirely against hermetic local emulator endpoints with zero external cloud calls.

#### Scenario: Critical user journey verification
- **WHEN** E2E testing stage runs in CI
- **THEN** Playwright executes smoke tests verifying home page rendering, responsive navigation targets, and policy summary rendering without contacting live third-party cloud services

### Requirement: Non-Prod (SIT) Continuous Deployment Pipeline
The continuous delivery pipeline SHALL automatically deploy Terraform-managed AWS infrastructure (Lambda, API Gateway, S3, SQS, CloudFront) via GitHub OIDC, sync the static Next.js frontend to S3 with CloudFront invalidation, and apply database migrations to the SIT Supabase project (`llhzdoqqdndjdrqdzzuc`) whenever commits are merged to the `develop` branch.

#### Scenario: Automated deployment on develop branch merge
- **WHEN** a change is merged to `develop`
- **THEN** GitHub Actions assumes the `dev` AWS OIDC role, applies Terraform for `dev`, builds and syncs `apps/web/out` to the `dev` S3 hosting bucket with CloudFront invalidation, and applies database migrations to Supabase project `llhzdoqqdndjdrqdzzuc`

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
