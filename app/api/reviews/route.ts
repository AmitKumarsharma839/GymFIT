import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const reviews = await prisma.review.findMany({
    include: {
      user: { select: { name: true, image: true } },
      trainer: { include: { user: { select: { name: true } } } }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return ok({ reviews });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession();
  const input = await jsonBody(request, reviewSchema);
  const review = await prisma.review.upsert({
    where: { userId_trainerId: { userId: session.user.id, trainerId: input.trainerId } },
    update: { rating: input.rating, comment: input.comment },
    create: { userId: session.user.id, ...input }
  });

  const aggregate = await prisma.review.aggregate({
    where: { trainerId: input.trainerId },
    _avg: { rating: true }
  });
  await prisma.trainerProfile.update({
    where: { id: input.trainerId },
    data: { rating: aggregate._avg.rating || 0 }
  });

  return ok({ review }, { status: 201 });
});
