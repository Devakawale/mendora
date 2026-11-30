import type { RepairRequest } from "../types";

export function isDemoMode(): boolean {
  return import.meta.env.VITE_DEMO_MODE === "true";
}

export const demoRequests: RepairRequest[] = [
  { requestId: "DEMO-1001", customerId: "demo-customer", category: "Mixer grinder", applianceName: "Mixer grinder", brand: "Prestige", symptoms: "Motor runs but blades rotate slowly.", description: "Intermittent slow blade rotation.", city: "Pune", urgency: "NORMAL", status: "DIAGNOSIS_AVAILABLE", createdAt: new Date().toISOString(), diagnosis: { summary: "The reported symptom may relate to a coupling, blade assembly or motor load issue.", possibleCauses: ["Worn coupling", "Blade assembly obstruction", "Motor or electrical issue"], confidenceNote: "Preliminary possibilities only; an in-person inspection is required.", safetyPrecautions: ["Disconnect from power before external inspection.", "Do not open electrical components."], recommendedSkill: "Mixer grinder repair", inspectionRecommended: true, repairabilityConsiderations: ["Parts availability and motor condition need inspection."], additionalInformationNeeded: ["Does the motor sound change under load?"] } }
];
