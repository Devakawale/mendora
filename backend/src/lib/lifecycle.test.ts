import {canTransition} from "./lifecycle";
test("customer may approve a pending quotation",()=>expect(canTransition("CUSTOMER_APPROVAL_PENDING","APPROVED","CUSTOMER")).toBe(true));
test("customer cannot mark repair completed",()=>expect(canTransition("QUALITY_CHECK","COMPLETED","CUSTOMER")).toBe(false));
test("invalid transitions are rejected",()=>expect(canTransition("SUBMITTED","COMPLETED","ADMIN")).toBe(false));
