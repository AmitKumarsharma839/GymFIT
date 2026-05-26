import { NextRequest } from "next/server";
import { ApiError, apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { membershipSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export const PATCH = apiHandler(async (request: NextRequest, context) => {
  await requireSession(["ADMIN"]);
  const { id } = await (context as Context).params;
  const input = await jsonBody(request, membershipSchema.partial());
  const plan = await prisma.membershipPlan.update({ where: { id }, data: input });
  return ok({ plan });
});

export const DELETE = apiHandler(async (_request: NextRequest, context) => {
  await requireSession(["ADMIN"]);
  const { id } = await (context as Context).params;
  const subscriptions = await prisma.membershipSubscription.count({ where: { planId: id } });
  if (subscriptions > 0) {
    throw new ApiError(409, "Plan has subscriptions and cannot be deleted");
  }
  await prisma.membershipPlan.delete({ where: { id } });
  return ok({ success: true });
});
