import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { workoutSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export const PATCH = apiHandler(async (request: NextRequest, context) => {
  await requireSession(["ADMIN", "TRAINER"]);
  const { id } = await (context as Context).params;
  const input = await jsonBody(request, workoutSchema.partial());
  const plan = await prisma.workoutPlan.update({ where: { id }, data: input });
  return ok({ plan });
});

export const DELETE = apiHandler(async (_request: NextRequest, context) => {
  await requireSession(["ADMIN", "TRAINER"]);
  const { id } = await (context as Context).params;
  await prisma.workoutPlan.delete({ where: { id } });
  return ok({ success: true });
});
