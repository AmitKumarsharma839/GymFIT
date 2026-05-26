import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { workoutSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const session = await requireSession();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { trainerProfile: true }
  });

  const where =
    session.user.role === "ADMIN"
      ? {}
      : session.user.role === "TRAINER"
        ? { trainerId: user?.trainerProfile?.id }
        : { OR: [{ userId: session.user.id }, { userId: null }] };

  const plans = await prisma.workoutPlan.findMany({
    where,
    include: {
      trainer: { include: { user: { select: { name: true, image: true } } } },
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return ok({ plans });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession(["ADMIN", "TRAINER"]);
  const input = await jsonBody(request, workoutSchema);
  const trainer = await prisma.trainerProfile.findUnique({ where: { userId: session.user.id } });

  const plan = await prisma.workoutPlan.create({
    data: {
      ...input,
      trainerId: session.user.role === "TRAINER" ? trainer?.id : undefined
    }
  });

  return ok({ plan }, { status: 201 });
});
