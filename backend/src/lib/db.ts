import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
  TransactWriteCommand,
} from "@aws-sdk/lib-dynamodb";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const tables = {
  users: process.env.TABLE_USERS || "MendoraUsers",
  requests: process.env.TABLE_REQUESTS || "MendoraRepairRequests",
  repairers: process.env.TABLE_REPAIRERS || "MendoraRepairers",
  quotes: process.env.TABLE_QUOTES || "MendoraQuotations",
  history: process.env.TABLE_HISTORY || "MendoraRepairHistory",
  notifications: process.env.TABLE_NOTIFICATIONS || "MendoraNotifications",
};

export const db = {
  get: (TableName: string, Key: Record<string, unknown>) =>
    client.send(new GetCommand({ TableName, Key, ConsistentRead: true })),

  put: (TableName: string, Item: Record<string, unknown>, condition?: string) =>
    client.send(new PutCommand({ TableName, Item, ConditionExpression: condition })),

  query: (
    TableName: string,
    KeyConditionExpression: string,
    ExpressionAttributeValues: Record<string, unknown>,
    IndexName?: string
  ) =>
    client.send(new QueryCommand({
      TableName,
      KeyConditionExpression,
      ExpressionAttributeValues,
      IndexName,
      ScanIndexForward: false,
    })),

  scan: (TableName: string) =>
    client.send(new ScanCommand({ TableName })),

  update: (
    TableName: string,
    Key: Record<string, unknown>,
    UpdateExpression: string,
    ExpressionAttributeValues: Record<string, unknown>,
    ConditionExpression?: string
  ) =>
    client.send(new UpdateCommand({
      TableName,
      Key,
      UpdateExpression,
      ExpressionAttributeValues,
      ExpressionAttributeNames: { "#s": "status" },
      ConditionExpression,
      ReturnValues: "ALL_NEW",
    })),

  transactWrite: (TransactItems: any[]) =>
    client.send(new TransactWriteCommand({ TransactItems })),
};