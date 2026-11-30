import type { APIGatewayProxyEventV2 } from "aws-lambda";
import type { AuthContext,Role } from "../types";
export function authContext(event:APIGatewayProxyEventV2):AuthContext{
 const requestContext=event as unknown as {requestContext:{authorizer?:{jwt?:{claims?:Record<string,unknown>}}}};
 const authorizer=requestContext.requestContext.authorizer;
 const claims=authorizer?.jwt?.claims;
 if(!claims?.sub)throw new Error("Unauthorized");
 const groups=Array.isArray(claims["cognito:groups"])?claims["cognito:groups"]:[];
 const role=(groups.includes("ADMIN")?"ADMIN":groups.includes("REPAIRER")?"REPAIRER":"CUSTOMER") as Role;
 return {userId:String(claims.sub),role};
}
export function requireRole(auth:AuthContext,roles:Role[]){if(!roles.includes(auth.role))throw new Error("Forbidden: role not allowed");}
