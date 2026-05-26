import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminClient } from "./admin-client";

export const metadata = { title: "Admin Panel" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [users, payments, attendance] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        assignedTrainer: { include: { user: { select: { name: true } } } }
      },
      orderBy: { createdAt: "desc" },
      take: 80
    }),
    prisma.payment.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 80
    }),
    prisma.attendance.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { checkedAt: "desc" },
      take: 80
    })
  ]);

  return (
    <DashboardShell admin>
      <AdminClient users={users} payments={payments} attendance={attendance} />
    </DashboardShell>
  );
}
