# Testing

## Commands
`npm run typecheck`, `npm run test`, `npm run build`.

## Required test cases
- Cognito missing/invalid JWT rejected by API Gateway.
- Customer A cannot read/update Customer B request.
- Repairer cannot access an unassigned request.
- Customer cannot create quotation or update repairer-only status.
- Admin endpoints require ADMIN group.
- Invalid category, urgency, age and oversized text rejected.
- Presign refuses non-image MIME, oversized files and non-owned request.
- Quote approval only allowed by owning customer.
- Illegal lifecycle transition rejected.
- Duplicate request and duplicate quote protections verified.
- SQS worker retries transient Bedrock errors and moves poison messages to DLQ.
- Bedrock malformed JSON is rejected; no fake diagnosis is stored.
