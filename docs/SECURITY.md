# Security Plan

## Identity and authorization
Cognito JWTs are validated by API Gateway. Lambda derives user ID and role from verified token claims, never from request JSON. Customer ownership and repairer assignment checks are server-side. Admin group membership is provisioned by an administrator; public signup cannot set a role.

## Data protection
S3 blocks public access, encrypts objects and issues short-lived presigned PUT URLs only after checking request ownership. Uploads allow JPEG/PNG/WebP up to 8 MiB. Never return unrestricted object URLs. DynamoDB encryption and TLS are enabled.

## API protection
Validate all request fields server-side, restrict CORS to deployed origins, use API throttling/WAF for production, avoid leaking stack traces, and rate-limit AI endpoints. Add idempotency keys to all retryable mutations.

## AI safety
Treat customer text and image contents as untrusted. Do not execute model output. Validate the expected JSON schema, keep AI advisory, provide safety caveats, and never permit the model to perform authorization or database actions.

## AWS
Use per-function IAM roles and least privilege; no access keys in source. Configure Secrets Manager for any future third-party credentials. Enable CloudWatch alarms, CloudTrail, AWS Budgets and billing notifications.

## Remaining pre-production tasks
Add Cognito group provisioning automation, WAF/rate-limit rules, antivirus/content scanning for uploaded files, full audit log retention, data export/deletion workflow, threat-model review, dependency scanning and penetration testing. This starter is not a security certification.
