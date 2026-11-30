import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { S3Client,PutObjectCommand,HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ulid } from "ulid";
import { authContext,requireRole } from "../lib/auth";
import { bodyOf,fail,json } from "../lib/http";
import { db,tables } from "../lib/db";
const s3=new S3Client({});
const allowed=["image/jpeg","image/png","image/webp"];
export const presign:APIGatewayProxyHandlerV2=async event=>{try{
 const a=authContext(event);requireRole(a,["CUSTOMER"]);
 const b=bodyOf<{requestId:string;fileName:string;contentType:string;size:number}>(event.body);
 if(!b.requestId||!allowed.includes(b.contentType)||!Number.isInteger(b.size)||b.size<1||b.size>Number(process.env.MAX_UPLOAD_BYTES||8388608))throw new Error("Invalid upload metadata");
 const request=await db.get(tables.requests,{requestId:b.requestId});if(!request.Item||request.Item.customerId!==a.userId)throw new Error("Forbidden: request ownership check failed");
 const key=`customers/${a.userId}/requests/${b.requestId}/${ulid()}`;
 const command=new PutObjectCommand({Bucket:process.env.UPLOAD_BUCKET!,Key:key,ContentType:b.contentType,Metadata:{owner:a.userId,requestid:b.requestId}});
 const uploadUrl=await getSignedUrl(s3,command,{expiresIn:300});
 return json(200,{uploadUrl,key,expiresIn:300});
 }catch(e){return fail(e);}};
export const complete:APIGatewayProxyHandlerV2=async event=>{try{
 const a=authContext(event);requireRole(a,["CUSTOMER"]);
 const b=bodyOf<{requestId:string;key:string}>(event.body);
 if(!b.key?.startsWith(`customers/${a.userId}/requests/${b.requestId}/`))throw new Error("Forbidden: invalid object key");
 const head=await s3.send(new HeadObjectCommand({Bucket:process.env.UPLOAD_BUCKET!,Key:b.key}));
 if(!["image/jpeg","image/png","image/webp"].includes(head.ContentType||"")||(head.ContentLength||0)>Number(process.env.MAX_UPLOAD_BYTES||8388608))throw new Error("Uploaded file failed validation");
 await db.update(tables.requests,{requestId:b.requestId},"SET imageKeys = list_append(if_not_exists(imageKeys,:empty),:keys), updatedAt=:now",{":empty":[],":keys":[b.key],":now":new Date().toISOString()}, "customerId = :owner");
 return json(200,{attached:true});
 }catch(e){return fail(e);}};
