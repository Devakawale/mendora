import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { authContext } from "../lib/auth";
import { fail, json } from "../lib/http";
import { db, tables } from "../lib/db";
import { rankRepairers } from "../lib/matching";

export const matches: APIGatewayProxyHandlerV2 = async event => {
  try {
    const auth = authContext(event);
    const id = event.pathParameters?.id;

    if (!id) throw new Error("Request id is required");

    const req = await db.get(tables.requests, { requestId: id });

    if (!req.Item || (req.Item.customerId !== auth.userId && auth.role !== "ADMIN")) {
      throw new Error("Forbidden: ownership check failed");
    }

    const result = await db.scan(tables.repairers);

    const candidates = (result.Items || [])
      .filter(x => x.entityType === "REPAIRER_PROFILE" && x.verificationStatus === "VERIFIED")
      .map(x => ({
        repairerId: String(x.userId),
        skills: (x.skills || []) as string[],
        serviceCities: (x.serviceCities || []) as string[],
        verified: true,
        available: Boolean(x.available),
        minPrice: x.minPrice as number | undefined,
        maxPrice: x.maxPrice as number | undefined,
      }));

    return json(200, {
      ranking: rankRepairers(candidates, {
        category: req.Item.category,
        city: req.Item.city,
      }),
      scoring: "Skill 40, service city 25, verified 15, availability 10, budget fit 10. Missing criteria score zero; ranking is indicative.",
    });
  } catch (e) {
    return fail(e);
  }
};