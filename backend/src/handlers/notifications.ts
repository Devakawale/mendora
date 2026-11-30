import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import {authContext} from "../lib/auth";import {db,tables} from "../lib/db";import {fail,json} from "../lib/http";
export const list:APIGatewayProxyHandlerV2=async event=>{try{const a=authContext(event);const r=await db.query(tables.notifications,"userId = :u",{":u":a.userId});return json(200,{items:r.Items||[]});}catch(e){return fail(e);}};
