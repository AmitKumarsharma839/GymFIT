import Link from "next/link";
import { Salad } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DietPurchaseButton } from "./purchase-button";
import styles from "../public.module.css";

export const metadata = { title: "Diet Plans" };
export const dynamic = "force-dynamic";

export default async function DietPlansPage() {
  const plans = await prisma.dietPlan.findMany({
    include: { trainer: { include: { user: { select: { name: true } } } } },
    orderBy: { price: "asc" }
  });

  return (
    <main>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">Nutrition</span>
          <h1>Purchase diet plans with calories, macros, and downloadable sample charts.</h1>
          <p>Each plan includes a structured meal schedule and can be purchased from the member portal.</p>
        </div>
      </header>
      <section className="section">
        <div className={`container ${styles.cards3}`}>
          {plans.map((plan) => (
            <article className={styles.panel} key={plan.id}>
              <Salad size={24} />
              <h3>{plan.title}</h3>
              <p>{plan.description}</p>
              <p>
                <strong>₹{Number(plan.price).toLocaleString("en-IN")}</strong> · {plan.calories} kcal ·{" "}
                {plan.proteinGrams}g protein
              </p>
              <p>Coach: {plan.trainer?.user.name || "FitForge nutrition team"}</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <DietPurchaseButton id={plan.id} title={plan.title} />
                <Link className="button secondary" href={`/api/diet-plans/${plan.id}/download`}>
                  Download chart
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
