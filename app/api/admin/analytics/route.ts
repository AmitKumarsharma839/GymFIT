import { startOfMonth, subMonths } from "date-fns";
import { apiHandler, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export const GET = apiHandler(async () => {
  await requireSession(["ADMIN"]);
  const monthStart = startOfMonth(new Date());
  const sixMonthsAgo = startOfMonth(subMonths(new Date(), 5));

  const [users, trainers, activeSubscriptions, revenue, attendance, recentPayments] = await Promise.all([
    prisma.user.count(),
    prisma.trainerProfile.count(),
    prisma.membershipSubscription.count({ where: { status: "ACTIVE", endDate: { gte: new Date() } } }),
    prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    prisma.attendance.count({ where: { type: "CHECK_IN", checkedAt: { gte: monthStart } } }),
    prisma.payment.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { amount: true, createdAt: true, purpose: true },
      orderBy: { createdAt: "asc" }
    })
  ]);

  const monthlyRevenue = Array.from({ length: 6 }).map((_, index) => {
    const date = startOfMonth(subMonths(new Date(), 5 - index));
    const label = date.toLocaleString("en", { month: "short" });
    const total = recentPayments
      .filter((payment) => payment.createdAt >= date && payment.createdAt < startOfMonth(subMonths(new Date(), 4 - index)))
      .reduce((sum, payment) => sum + Number(payment.amount), 0);
    return { label, total };
  });

  return ok({
    metrics: {
      users,
      trainers,
      activeSubscriptions,
      revenue: Number(revenue._sum.amount || 0),
      attendance
    },
    monthlyRevenue
  });
});
