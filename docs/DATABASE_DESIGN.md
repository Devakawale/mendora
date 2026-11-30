# Database Design

DynamoDB uses maintainable domain tables for the MVP. All tables use on-demand billing and encryption at rest. Point-in-time recovery is enabled for repair requests.

| Table | Partition key | Sort key / GSI | Purpose |
|---|---|---|---|
| MendoraUsers | userId | — | Profile and role metadata |
| MendoraRepairRequests | requestId | GSI CustomerRequestsIndex: customerId + createdAt | Repair reports and diagnosis |
| MendoraRepairers | userId | — | Skills, service cities, verification and availability |
| MendoraQuotations | quoteId | — | Repairer quotations and decisions |
| MendoraRepairHistory | requestId | eventId | Append-only repair status events |
| MendoraNotifications | userId | createdAt | In-app notifications |

## Access patterns
- Request by ID: GetItem on Requests.
- Customer requests: Query CustomerRequestsIndex by customerId.
- Repairer profile: GetItem by userId.
- Repair history: Query by requestId.
- Notifications: Query by userId.
- Quote: GetItem by quoteId.

## Production hardening
Add indexes for repairer city/category, request status, quote request ID and admin reporting. Use conditional updates, version attributes and transactional writes where multi-record invariants require them. Define retention/deletion rules; do not TTL repair history.
