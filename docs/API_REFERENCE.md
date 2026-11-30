# API Reference

All endpoints except `/health` require Cognito JWT authorizer. Roles are derived from Cognito groups.

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health |
| POST | `/repair-requests` | CUSTOMER | Create request and enqueue diagnosis |
| GET | `/repair-requests` | CUSTOMER/ADMIN | List owned requests / admin list |
| GET | `/repair-requests/{id}` | CUSTOMER/assigned REPAIRER/ADMIN | Get request with ownership check |
| POST | `/uploads/presign` | CUSTOMER | Get short-lived image PUT URL |
| POST | `/uploads/complete` | CUSTOMER | Validate uploaded object and attach key |
| GET | `/repair-requests/{id}/matches` | Owner/ADMIN | Ranked repairer candidates |
| POST | `/quotations` | Assigned REPAIRER | Submit quote |
| POST | `/quotations/{id}/decision` | CUSTOMER owner | Approve/reject quote |
| PATCH | `/repair-requests/{id}/status` | Authorized participant | Guarded lifecycle update |
| GET | `/notifications` | Authenticated user | List own notifications |

All request bodies are JSON. Error responses contain a safe `message`; internal stack traces are not returned.
