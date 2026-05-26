import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const session = await requireSession();
  const profile = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      assignedTrainer: { include: { user: { select: { name: true, image: true } } } },
      memberships: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 },
      purchasedDietPlans: { include: { dietPlan: true }, orderBy: { createdAt: "desc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 8 },
      progress: { orderBy: { recordedAt: "asc" } },
      notifications: { orderBy: { createdAt: "desc" }, take: 6 }
    }
  });

  return ok({ profile });
});

export const PATCH = apiHandler(async (request: NextRequest) => {
  const session = await requireSession();
  const input = await jsonBody(request, profileSchema);

  const profile = await prisma.user.update({
    where: { id: session.user.id },
    data: input,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      bio: true,
      goals: true,
      heightCm: true,
      weightKg: true,
      image: true
    }
  });

  return ok({ profile });
});
