import { NextRequest } from "next/server";
import { z } from "zod";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

const updateRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["ADMIN", "TRAINER", "MEMBER"])
});

export const GET = apiHandler(async () => {
  await requireSession(["ADMIN"]);
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      createdAt: true,
      assignedTrainer: { include: { user: { select: { name: true } } } }
    },
    orderBy: { createdAt: "desc" }
  });
  return ok({ users });
});

export const PATCH = apiHandler(async (request: NextRequest) => {
  await requireSession(["ADMIN"]);
  const input = await jsonBody(request, updateRoleSchema);
  const user = await prisma.user.update({
    where: { id: input.userId },
    data: { role: input.role },
    select: { id: true, name: true, email: true, role: true }
  });
  return ok({ user });
});
