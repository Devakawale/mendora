import type { APIGatewayProxyResultV2 } from "aws-lambda";
export function json(statusCode:number, body:unknown):APIGatewayProxyResultV2{return {statusCode,headers:{"content-type":"application/json","cache-control":"no-store","x-content-type-options":"nosniff"},body:JSON.stringify(body)};}
export function bodyOf<T>(raw:string|undefined):T{if(!raw)throw new Error("Request body is required");return JSON.parse(raw) as T;}
export function fail(error:unknown){const message=error instanceof Error?error.message:"Unexpected error";const status=/required|invalid|must be|not allowed/i.test(message)?400:/not found/i.test(message)?404:/forbidden|unauthorized/i.test(message)?403:500;return json(status,{message:status===500?"Internal server error":message});}
