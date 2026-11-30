# Technical Design

## Architecture
React/Vite is delivered through CloudFront (configure distribution as a deployment follow-up). API Gateway HTTP API validates Cognito JWTs. TypeScript Lambda functions enforce role and ownership checks. DynamoDB stores operational records, S3 stores private uploads, SQS decouples diagnosis, and a Lambda worker invokes Bedrock. CloudWatch captures logs and metrics. EventBridge/SNS are optional notification extensions.

## Async diagnosis
POST repair request -> validate -> persist request -> enqueue SQS -> return request ID. Worker reads request, marks AI_PROCESSING, invokes Bedrock with untrusted-input instructions, validates JSON shape, stores diagnosis and changes status. Failures throw so SQS retry/DLQ applies; no fabricated diagnosis is returned.

## Repairer matching
Configurable transparent weighted score: skill 40, service city 25, verified 15, availability 10, budget fit 10. The MVP implementation ranks eligible profiles; production geographic radius matching should use geohashes or Amazon Location Service.

## Reliability
Use SQS visibility timeout above worker timeout, max receives and DLQ. Use conditional DynamoDB writes and version checks for status transitions. Add idempotency keys to public write endpoints before production traffic. Set reserved concurrency and queue alarms before load testing.
