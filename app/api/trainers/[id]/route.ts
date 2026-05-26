import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { trainerSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export const PATCH = apiHandler(async (request: NextRequest, context) => {
  await requireSession(["ADMIN"]);
  const { id } = await (context as Context).params;
  const input = await jsonBody(request, trainerSchema.partial().omit({ userId: true }));
  const trainer = await prisma.trainerProfile.update({ where: { id }, data: input });
  return ok({ trainer });
});

export const DELETE = apiHandler(async (_request: NextRequest, context) => {
  await requireSession(["ADMIN"]);
  const { id } = await (context as Context).params;
  await prisma.trainerProfile.delete({ where: { id } });
  return ok({ success: true });
});
