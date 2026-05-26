import { NextRequest } from "next/server";
import { startOfMonth } from "date-fns";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { attendanceSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const session = await requireSession();
  const where = session.user.role === "ADMIN" ? {} : { userId: session.user.id };
  const attendances = await prisma.attendance.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { checkedAt: "desc" },
    take: 200
  });

  const monthlyVisits = await prisma.attendance.groupBy({
    by: ["userId"],
    where: { ...where, type: "CHECK_IN", checkedAt: { gte: startOfMonth(new Date()) } },
    _count: { id: true }
  });

  return ok({ attendances, monthlyVisits });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession();
  const input = await jsonBody(request, attendanceSchema);
  const targetUserId = input.userId || session.user.id;

  if (targetUserId !== session.user.id && !["ADMIN", "TRAINER"].includes(session.user.role)) {
    return ok({ error: "You can only mark your own attendance" }, { status: 403 });
  }

  const attendance = await prisma.attendance.create({
    data: { userId: targetUserId, type: input.type, note: input.note }
  });
  return ok({ attendance }, { status: 201 });
});
