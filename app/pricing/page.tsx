import { getServerSession } from "next-auth";
import { PlanCard } from "@/components/PlanCard";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "../public.module.css";

export const metadata = { title: "Pricing" };
export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const [plans, session] = await Promise.all([
    prisma.membershipPlan.findMany({ orderBy: { durationDays: "asc" } }),
    getServerSession(authOptions)
  ]);

  return (
    <main>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">Membership plans</span>
          <h1>Simple plans with automatic expiry tracking.</h1>
          <p>Purchase a plan through the mock payment flow and it appears instantly in the member dashboard.</p>
        </div>
      </header>
      <section className="section">
        <div className={`container ${styles.cards4}`}>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} authed={Boolean(session)} />
          ))}
        </div>
      </section>
    </main>
  );
}
