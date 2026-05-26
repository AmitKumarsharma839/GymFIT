import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "./dashboard-client";
import { TrainerDashboardClient } from "./trainer-dashboard-client";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }

  if (session.user.role === "TRAINER") {
    const trainer = await prisma.trainerProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        user: true,
        assignedUsers: {
          include: {
            memberships: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 },
            progress: { orderBy: { recordedAt: "desc" }, take: 1 }
          }
        },
        workoutPlans: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
        dietPlans: { orderBy: { createdAt: "desc" } }
      }
    });

    const messages = await prisma.message.findMany({
      where: { OR: [{ senderId: session.user.id }, { receiverId: session.user.id }] },
      include: {
        sender: { select: { name: true } },
        receiver: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 20
    });

    return (
      <DashboardShell>
        <TrainerDashboardClient trainer={trainer} messages={messages} />
      </DashboardShell>
    );
  }

  const [profile, plans, trainers, diets, workouts, attendance] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        assignedTrainer: { include: { user: { select: { name: true, image: true } } } },
        memberships: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 },
        purchasedDietPlans: { include: { dietPlan: true }, orderBy: { createdAt: "desc" } },
        payments: { orderBy: { createdAt: "desc" }, take: 10 },
        progress: { orderBy: { recordedAt: "asc" } }
      }
    }),
    prisma.membershipPlan.findMany({ orderBy: { durationDays: "asc" } }),
    prisma.trainerProfile.findMany({ include: { user: { select: { name: true, image: true } } }, orderBy: { rating: "desc" } }),
    prisma.dietPlan.findMany({ orderBy: { price: "asc" } }),
    prisma.workoutPlan.findMany({
      where: { OR: [{ userId: session.user.id }, { userId: null }] },
      include: { trainer: { include: { user: { select: { name: true } } } } },
      orderBy: { dayOfWeek: "asc" }
    }),
    prisma.attendance.findMany({ where: { userId: session.user.id }, orderBy: { checkedAt: "desc" }, take: 30 })
  ]);

  return (
    <DashboardShell>
      <DashboardClient
        initialProfile={profile}
        plans={plans}
        trainers={trainers}
        diets={diets}
        workouts={workouts}
        attendance={attendance}
      />
    </DashboardShell>
  );
}
