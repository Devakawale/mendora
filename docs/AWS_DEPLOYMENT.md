# AWS Deployment

1. Install AWS CLI and SAM CLI; configure a named AWS profile.
2. Create an AWS Budget and billing alert before deploying.
3. Review region, model ID, CORS origins, retention and IAM policies.
4. From repository root run `npm install`, `npm run build`, then `sam build -t infrastructure/template.yaml`.
5. Deploy using `sam deploy --guided --template-file infrastructure/template.yaml`.
6. Save stack outputs securely: API URL, Cognito User Pool ID/client ID, bucket name and queue URL.
7. Enable a supported Bedrock model in the same region and set `BedrockModelId` on stack update.
8. Configure frontend environment variables and deploy the frontend behind CloudFront/S3 with HTTPS.
9. Update CORS origins to the exact frontend origin.
10. Configure Cognito groups CUSTOMER, REPAIRER and ADMIN. Never allow self-service ADMIN role assignment.
11. Configure CloudWatch alarms for Lambda errors/throttles, SQS age/depth, DLQ visible messages and API 4xx/5xx.
12. Verify IAM, upload ownership, cross-user access and deletion/retention policy before real data.

## Cleanup
Use `sam delete --stack-name <stack-name>` after exporting any required data. Empty versioned S3 bucket objects before deleting the bucket if necessary. Check for retained resources and ongoing charges.
