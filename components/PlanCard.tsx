"use client";

import { Check, CreditCard } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/Providers";
import styles from "./plan-card.module.css";

type Plan = {
  id: string;
  name: string;
  price: unknown;
  durationDays: number;
  features: string[];
  highlighted?: boolean;
};

export function PlanCard({ plan, authed = false }: { plan: Plan; authed?: boolean }) {
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();

  async function purchase() {
    if (!authed) {
      window.location.href = "/login";
      return;
    }

    setLoading(true);
    const response = await fetch(`/api/memberships/${plan.id}/purchase`, { method: "POST" });
    setLoading(false);

    if (!response.ok) {
      notify("Could not complete membership purchase", "error");
      return;
    }

    notify(`${plan.name} membership activated`);
  }

  return (
    <article className={`${styles.card} ${plan.highlighted ? styles.highlighted : ""}`}>
      <div>
        <span className="badge">{plan.durationDays} days</span>
        <h3>{plan.name}</h3>
        <p>
          <strong>₹{Number(plan.price).toLocaleString("en-IN")}</strong>
        </p>
      </div>
      <ul>
        {plan.features.map((feature) => (
          <li key={feature}>
            <Check size={17} />
            {feature}
          </li>
        ))}
      </ul>
      <button className="button brand" onClick={purchase} disabled={loading}>
        <CreditCard size={18} />
        {loading ? "Processing" : "Buy plan"}
      </button>
    </article>
  );
}
