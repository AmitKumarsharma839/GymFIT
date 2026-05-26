"use client";

import Image from "next/image";
import { Star, UserPlus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/Providers";
import styles from "./trainer-card.module.css";

type Trainer = {
  id: string;
  specialization: string;
  experience: number;
  bio: string;
  monthlyFee: unknown;
  rating: unknown;
  profileImage?: string | null;
  user: { name: string; image?: string | null };
  reviews?: { id: string; rating: number; comment: string; user: { name: string } }[];
};

export function TrainerCard({ trainer, authed = false }: { trainer: Trainer; authed?: boolean }) {
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();

  async function hire() {
    if (!authed) {
      window.location.href = "/login";
      return;
    }

    setLoading(true);
    const response = await fetch(`/api/trainers/${trainer.id}/hire`, { method: "POST" });
    setLoading(false);

    if (!response.ok) {
      notify("Could not hire trainer", "error");
      return;
    }

    notify(`${trainer.user.name} is now assigned to you`);
  }

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={trainer.profileImage || trainer.user.image || "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80"}
          alt={trainer.user.name}
          fill
          sizes="(max-width: 760px) 100vw, 33vw"
        />
      </div>
      <div className={styles.body}>
        <div className={styles.topline}>
          <span className="badge">{trainer.specialization}</span>
          <span className={styles.rating}>
            <Star size={16} fill="currentColor" />
            {Number(trainer.rating).toFixed(1)}
          </span>
        </div>
        <h3>{trainer.user.name}</h3>
        <p>{trainer.bio}</p>
        <div className={styles.meta}>
          <span>{trainer.experience}+ years</span>
          <strong>₹{Number(trainer.monthlyFee).toLocaleString("en-IN")}/mo</strong>
        </div>
        {trainer.reviews?.[0] ? <small>“{trainer.reviews[0].comment}”</small> : null}
        <button className="button brand" onClick={hire} disabled={loading}>
          <UserPlus size={18} />
          {loading ? "Booking" : "Hire trainer"}
        </button>
      </div>
    </article>
  );
}
