
import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { ulid } from "ulid";
import { authContext, requireRole } from "../lib/auth";
import { bodyOf, fail, json } from "../lib/http";
import { db, tables } from "../lib/db";

export const create: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const a = authContext(event);
    requireRole(a, ["REPAIRER"]);

    const b = bodyOf<{
      requestId: string;
      labourCost: number;
      partsCost: number;
      otherCosts: number;
      expectedDays: number;
      notes: string;
      warranty?: string;
    }>(event.body);

    if (!b.requestId) throw new Error("Request ID is required");

    for (const k of [
      "labourCost",
      "partsCost",
      "otherCosts",
      "expectedDays",
    ] as const) {
      if (!Number.isFinite(b[k]) || b[k] < 0) {
        throw new Error(`Invalid ${k}`);
      }
    }

    const r = await db.get(tables.requests, {
      requestId: b.requestId,
    });

    if (!r.Item || r.Item.assignedRepairerId !== a.userId) {
      throw new Error("Forbidden: request is not assigned to this repairer");
    }

    const now = new Date().toISOString();
    const quoteId = ulid();
    const total = b.labourCost + b.partsCost + b.otherCosts;

    const item = {
      quoteId,
      requestId: b.requestId,
      repairerId: a.userId,
      labourCost: b.labourCost,
      partsCost: b.partsCost,
      otherCosts: b.otherCosts,
      expectedDays: b.expectedDays,
      notes: b.notes,
      warranty: b.warranty,
      total,
      status: "PENDING",
      createdAt: now,
    };

    await db.transactWrite([
      {
        Put: {
          TableName: tables.quotes,
          Item: item,
          ConditionExpression: "attribute_not_exists(quoteId)",
        },
      },
      {
        Update: {
          TableName: tables.requests,
          Key: { requestId: b.requestId },
          UpdateExpression: "SET #s = :next, updatedAt = :now",
          ConditionExpression:
            "assignedRepairerId = :repairer AND #s = :submitted",
          ExpressionAttributeNames: {
            "#s": "status",
          },
          ExpressionAttributeValues: {
            ":next": "CUSTOMER_APPROVAL_PENDING",
            ":now": now,
            ":repairer": a.userId,
            ":submitted": "QUOTATION_SUBMITTED",
          },
        },
      },
    ]);

    return json(201, {
      quoteId,
      total,
      status: item.status,
    });
  } catch (e) {
    return fail(e);
  }
};

export const decide: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const a = authContext(event);
    requireRole(a, ["CUSTOMER"]);

    const quoteId = event.pathParameters?.id;
    if (!quoteId) throw new Error("Quote ID is required");

    const b = bodyOf<{
      decision: "APPROVED" | "REJECTED";
    }>(event.body);

    if (!["APPROVED", "REJECTED"].includes(b.decision)) {
      throw new Error("Invalid decision");
    }

    const q = await db.get(tables.quotes, { quoteId });

    if (!q.Item) {
      throw new Error("Quotation not found");
    }

    const requestId = q.Item.requestId;

    const r = await db.get(tables.requests, { requestId });

    if (!r.Item || r.Item.customerId !== a.userId) {
      throw new Error("Forbidden: quotation ownership check failed");
    }

    const now = new Date().toISOString();

    await db.transactWrite([
      {
        Update: {
          TableName: tables.quotes,
          Key: { quoteId },
          UpdateExpression: "SET #s = :decision, decidedAt = :now",
          ConditionExpression: "#s = :pending",
          ExpressionAttributeNames: {
            "#s": "status",
          },
          ExpressionAttributeValues: {
            ":decision": b.decision,
            ":now": now,
            ":pending": "PENDING",
          },
        },
      },
      {
        Update: {
          TableName: tables.requests,
          Key: { requestId },
          UpdateExpression: "SET #s = :decision, updatedAt = :now",
          ConditionExpression:
            "customerId = :customer AND #s = :approvalPending",
          ExpressionAttributeNames: {
            "#s": "status",
          },
          ExpressionAttributeValues: {
            ":decision": b.decision,
            ":now": now,
            ":customer": a.userId,
            ":approvalPending": "CUSTOMER_APPROVAL_PENDING",
          },
        },
      },
    ]);

    return json(200, {
      quoteId,
      status: b.decision,
    });
  } catch (e) {
    return fail(e);
  }
};
