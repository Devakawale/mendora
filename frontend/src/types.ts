export type Role = "CUSTOMER" | "REPAIRER" | "ADMIN";
export type RepairStatus =
  | "SUBMITTED" | "AI_PROCESSING" | "DIAGNOSIS_AVAILABLE" | "MATCHING"
  | "REPAIRER_ASSIGNED" | "ACCEPTED" | "INSPECTION_PENDING" | "QUOTATION_SUBMITTED"
  | "CUSTOMER_APPROVAL_PENDING" | "APPROVED" | "WAITING_FOR_PARTS" | "IN_REPAIR"
  | "QUALITY_CHECK" | "COMPLETED" | "CANCELLED" | "REJECTED";
export interface RepairRequest {
  requestId: string; customerId: string; category: string; applianceName: string;
  brand: string; model?: string; ageYears?: number; symptoms: string; description: string;
  city: string; urgency: "LOW" | "NORMAL" | "HIGH"; status: RepairStatus; createdAt: string;
  diagnosis?: Diagnosis;
}
export interface Diagnosis {
  summary: string; possibleCauses: string[]; confidenceNote: string; safetyPrecautions: string[];
  recommendedSkill: string; inspectionRecommended: boolean; repairabilityConsiderations: string[];
  additionalInformationNeeded: string[];
}
