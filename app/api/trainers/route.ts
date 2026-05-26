import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { trainerSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const trainers = await prisma.trainerProfile.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, image: true } },
      reviews: { include: { user: { select: { name: true, image: true } } }, orderBy: { createdAt: "desc" } }
    },
    orderBy: { rating: "desc" }
  });
  return ok({ trainers });
});

export const POST = apiHandler(async (request: NextRequest) => {
  await requireSession(["ADMIN"]);
  const input = await jsonBody(request, trainerSchema);
  const trainer = await prisma.trainerProfile.create({ data: input });
  await prisma.user.update({ where: { id: input.userId }, data: { role: "TRAINER" } });
  return ok({ trainer }, { status: 201 });
});
