
import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { ulid } from "ulid";
import { authContext } from "../lib/auth";
import { bodyOf, fail, json } from "../lib/http";
import { db, tables } from "../lib/db";
import { canTransition } from "../lib/lifecycle";
import type { RepairStatus } from "../types";

export const update: APIGatewayProxyHandlerV2 = async event => {
  try {
    const a = authContext(event);
    const id = event.pathParameters?.id;

    if (!id) throw new Error("Request id is required");

    const b = bodyOf<{ status: RepairStatus; notes?: string }>(event.body);

    const got = await db.get(tables.requests, { requestId: id });
    if (!got.Item) throw new Error("Request not found");

    const item = got.Item;

    if (a.role === "CUSTOMER" && item.customerId !== a.userId) {
      throw new Error("Forbidden: ownership check failed");
    }

    if (a.role === "REPAIRER" && item.assignedRepairerId !== a.userId) {
      throw new Error("Forbidden: assignment check failed");
    }

    if (!canTransition(item.status as RepairStatus, b.status, a.role)) {
      throw new Error("Invalid status transition or role not allowed");
    }

    const now = new Date().toISOString();
    const eventId = ulid();

    await db.transactWrite([
      {
        Update: {
          TableName: tables.requests,
          Key: { requestId: id },
          UpdateExpression:
            "SET #s = :next, updatedAt = :now, version = version + :one",
          ConditionExpression: "#s = :prev AND version = :version",
          ExpressionAttributeNames: {
            "#s": "status"
          },
          ExpressionAttributeValues: {
            ":next": b.status,
            ":now": now,
            ":one": 1,
            ":prev": item.status,
            ":version": item.version
          }
        }
      },
      {
        Put: {
          TableName: tables.history,
          Item: {
            requestId: id,
            eventId,
            previousStatus: item.status,
            newStatus: b.status,
            actorId: a.userId,
            actorRole: a.role,
            notes: b.notes || "",
            createdAt: now
          },
          ConditionExpression: "attribute_not_exists(eventId)"
        }
      }
    ]);

    return json(200, {
      requestId: id,
      status: b.status,
      updatedAt: now
    });
  } catch (e) {
    return fail(e);
  }
};
