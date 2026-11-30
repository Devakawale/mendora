import type { APIGatewayProxyEventV2 } from "aws-lambda";
export type Role = "CUSTOMER" | "REPAIRER" | "ADMIN";
export interface AuthContext { userId: string; role: Role; }
export interface ApiEvent extends APIGatewayProxyEventV2 { auth?: AuthContext; }
export const statuses = ["SUBMITTED","AI_PROCESSING","DIAGNOSIS_AVAILABLE","MATCHING","REPAIRER_ASSIGNED","ACCEPTED","INSPECTION_PENDING","QUOTATION_SUBMITTED","CUSTOMER_APPROVAL_PENDING","APPROVED","WAITING_FOR_PARTS","IN_REPAIR","QUALITY_CHECK","COMPLETED","CANCELLED","REJECTED"] as const;
export type RepairStatus = typeof statuses[number];
