import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { membershipSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const plans = await prisma.membershipPlan.findMany({ orderBy: { durationDays: "asc" } });
  return ok({ plans });
});

export const POST = apiHandler(async (request: NextRequest) => {
  await requireSession(["ADMIN"]);
  const input = await jsonBody(request, membershipSchema);
  const plan = await prisma.membershipPlan.create({ data: input });
  return ok({ plan }, { status: 201 });
});
