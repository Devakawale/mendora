# Mendora — Repair smarter. Waste less.

Mendora is an AI-assisted appliance repair ecosystem for customers, repair professionals and administrators. This repository provides a runnable React frontend, TypeScript Lambda backend, AWS SAM infrastructure, security controls, tests and hackathon documentation.

## Stack
- React + TypeScript + Vite + Tailwind CSS
- API Gateway HTTP API + AWS Lambda
- Amazon Cognito User Pool JWT authorizer
- DynamoDB, private S3, SQS + DLQ
- Amazon Bedrock (optional until configured)
- CloudWatch, SNS/EventBridge extension points
- AWS SAM infrastructure as code

## Requirements
- Node.js 20+
- npm 10+
- AWS CLI and AWS SAM CLI for deployment
- An AWS account and permissions for deployed services

## Local setup
```bash
npm install
cp backend/.env.example backend/.env
npm run dev
```
The frontend defaults to `http://localhost:5173`. The backend can be run locally with SAM:
```bash
sam build -t infrastructure/template.yaml
sam local start-api -t .aws-sam/build/template.yaml --env-vars infrastructure/local-env.json
```
The local frontend uses `VITE_API_BASE_URL` from `frontend/.env.local` (copy `.env.example`). Without an API URL it displays a clear connection warning; it does not silently pretend that cloud services are connected.

## Build and tests
```bash
npm run typecheck
npm run test
npm run build
```

## AWS deployment
1. Configure an AWS CLI profile with least-privilege deployment permissions.
2. Review `infrastructure/template.yaml`, region and model availability.
3. Set a budget and billing alert in AWS before deploying.
4. Build and deploy:
```bash
sam build -t infrastructure/template.yaml
sam deploy --guided --template-file infrastructure/template.yaml
```
5. Create/configure the Cognito app client and frontend environment values from stack outputs.
6. Enable a supported Bedrock model in the deployment region and set `BEDROCK_MODEL_ID`.
7. Configure optional SNS email/SMS only after verified identities and permissions are ready.

Do not commit `.env` files, AWS credentials, Cognito secrets or generated deployment artifacts.

## Product modules
- Public landing page and role-aware application shell
- Customer repair request creation, appliance list, request tracking
- Repairer profile, incoming jobs, quotations and status changes
- Admin overview and repairer verification controls
- AI diagnosis worker through SQS and Bedrock
- Transparent repairer scoring
- Quotation approval/rejection and guarded lifecycle transitions
- In-app notifications
- Private image upload through short-lived presigned S3 URLs

## Demo mode
Demo mode is explicit (`VITE_DEMO_MODE=true`) and uses labelled sample data in the frontend only. It must not be mixed with real user records. Cloud metrics and AI outputs are never fabricated as real measurements.

## Important limitations
A source repository cannot activate AWS services by itself. Cognito, Bedrock model access, S3, DynamoDB, queues and IAM policies become live only after deployment and account configuration. Until then, use the labelled local/demo setup. Bedrock output is advisory, not a professional diagnosis.

## Documentation
See `docs/` for PRD, technical design, database design, security, deployment, testing, load testing and demo guidance.
