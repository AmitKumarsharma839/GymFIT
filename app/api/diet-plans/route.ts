import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { dietPlanSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const plans = await prisma.dietPlan.findMany({
    include: { trainer: { include: { user: { select: { name: true, image: true } } } } },
    orderBy: { price: "asc" }
  });
  return ok({ plans });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession(["ADMIN", "TRAINER"]);
  const input = await jsonBody(request, dietPlanSchema);
  const trainer = await prisma.trainerProfile.findUnique({ where: { userId: session.user.id } });
  const plan = await prisma.dietPlan.create({
    data: {
      ...input,
      trainerId: session.user.role === "TRAINER" ? trainer?.id : undefined
    }
  });
  return ok({ plan }, { status: 201 });
});
