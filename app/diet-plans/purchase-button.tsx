"use client";

import { CreditCard } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/Providers";

export function DietPurchaseButton({ id, title }: { id: string; title: string }) {
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();

  async function purchase() {
    setLoading(true);
    const response = await fetch(`/api/diet-plans/${id}/purchase`, { method: "POST" });
    setLoading(false);

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (!response.ok) {
      notify("Could not purchase diet plan", "error");
      return;
    }

    notify(`${title} added to your account`);
  }

  return (
    <button className="button brand" onClick={purchase} disabled={loading}>
      <CreditCard size={18} />
      {loading ? "Processing" : "Buy"}
    </button>
  );
}
