const categories=["Mixer grinder","Ceiling fan","Table fan","Electric iron","Refrigerator","Washing machine","Water purifier","Microwave","Electric kettle","TV","Small household electronics","Other"];
export interface CreateRequestInput{category:string;applianceName:string;brand:string;model?:string;ageYears?:number;symptoms:string;description:string;city:string;urgency:"LOW"|"NORMAL"|"HIGH";}
export function validateCreateRequest(x:CreateRequestInput){
 if(!x||typeof x!=="object")throw new Error("Invalid request body");
 for(const k of ["category","applianceName","brand","symptoms","description","city"] as const){if(typeof x[k]!=="string"||!x[k].trim())throw new Error(`${k} is required`);if(x[k].length>1500)throw new Error(`${k} is too long`);}
 if(!categories.includes(x.category))throw new Error("Invalid appliance category");
 if(!["LOW","NORMAL","HIGH"].includes(x.urgency))throw new Error("Invalid urgency");
 if(x.ageYears!==undefined&&(!Number.isFinite(x.ageYears)||x.ageYears<0||x.ageYears>100))throw new Error("Invalid appliance age");
 if(x.brand.length>100||x.city.length>100)throw new Error("Invalid field length");
 return x;
}
