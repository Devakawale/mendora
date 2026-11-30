import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { ulid } from "ulid";
import { authContext,requireRole } from "../lib/auth";
import { bodyOf,fail,json } from "../lib/http";
import { db,tables } from "../lib/db";
import { validateCreateRequest,type CreateRequestInput } from "../lib/validation";
import { SQSClient,SendMessageCommand } from "@aws-sdk/client-sqs";
const sqs=new SQSClient({});
export const create:APIGatewayProxyHandlerV2=async event=>{try{
 const auth=authContext(event);requireRole(auth,["CUSTOMER"]);
 const input=validateCreateRequest(bodyOf<CreateRequestInput>(event.body));
 const requestId=ulid(),now=new Date().toISOString();
 const item={requestId,customerId:auth.userId,...input,status:"SUBMITTED",createdAt:now,updatedAt:now,version:1};
 await db.put(tables.requests,item,"attribute_not_exists(requestId)");
 if(process.env.DIAGNOSIS_QUEUE_URL)await sqs.send(new SendMessageCommand({QueueUrl:process.env.DIAGNOSIS_QUEUE_URL,MessageBody:JSON.stringify({requestId,customerId:auth.userId}),MessageGroupId:undefined}));
 return json(201,{requestId,status:item.status});
 }catch(e){return fail(e);}};
export const list:APIGatewayProxyHandlerV2=async event=>{try{const a=authContext(event);const admin=a.role==="ADMIN";const result=admin?await db.query(tables.requests,"entityType = :e",{":e":"REPAIR_REQUEST"}):await db.query(tables.requests,"customerId = :id",{":id":a.userId},"CustomerRequestsIndex");return json(200,{items:result.Items||[]});}catch(e){return fail(e);}};
export const get:APIGatewayProxyHandlerV2=async event=>{try{const a=authContext(event);const id=event.pathParameters?.id;if(!id)throw new Error("Request id is required");const r=await db.get(tables.requests,{requestId:id});if(!r.Item)throw new Error("Request not found");const item=r.Item;if(a.role!=="ADMIN"&&item.customerId!==a.userId){if(a.role!=="REPAIRER"||item.assignedRepairerId!==a.userId)throw new Error("Forbidden: request ownership check failed");}return json(200,item);}catch(e){return fail(e);}};
