"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Activity, CheckCircle2, CreditCard, Dumbbell, Save, Upload } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { PlanCard } from "@/components/PlanCard";
import { TrainerCard } from "@/components/TrainerCard";
import { useToast } from "@/components/Providers";
import { DateText } from "@/components/DateText";
import { apiClient } from "@/services/api-client";
import styles from "./dashboard.module.css";

type AnyRecord = Record<string, any>;

export function DashboardClient({
  initialProfile,
  plans,
  trainers,
  diets,
  workouts,
  attendance
}: {
  initialProfile: AnyRecord | null;
  plans: AnyRecord[];
  trainers: AnyRecord[];
  diets: AnyRecord[];
  workouts: AnyRecord[];
  attendance: AnyRecord[];
}) {
  const { notify } = useToast();
  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: () => apiClient<{ profile: AnyRecord | null }>("/api/profile").then((data) => data.profile),
    initialData: initialProfile
  });

  const profile = profileQuery.data;
  const activeMembership = profile?.memberships?.[0];
  const checkIns = attendance.filter((item) => item.type === "CHECK_IN").length;
  const latestProgress = profile?.progress?.at(-1);

  const profileMutation = useMutation({
    mutationFn: (payload: AnyRecord) =>
      apiClient("/api/profile", { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => {
      notify("Profile updated");
      profileQuery.refetch();
    },
    onError: (error) => notify(error.message, "error")
  });

  const attendanceMutation = useMutation({
    mutationFn: (type: "CHECK_IN" | "CHECK_OUT") =>
      apiClient("/api/attendance", { method: "POST", body: JSON.stringify({ type }) }),
    onSuccess: () => notify("Attendance recorded"),
    onError: (error) => notify(error.message, "error")
  });

  function submitProfile(formData: FormData) {
    profileMutation.mutate({
      name: String(formData.get("name")),
      phone: String(formData.get("phone")),
      goals: String(formData.get("goals")),
      heightCm: Number(formData.get("heightCm")) || null,
      weightKg: Number(formData.get("weightKg")) || null
    });
  }

  function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => profileMutation.mutate({ image: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <>
      <div className={styles.header}>
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Welcome, {profile?.name}</h1>
          <p className="muted">Track your subscription, coaching, workouts, nutrition, attendance, and payments.</p>
        </div>
        <div>
          <button className="button brand" onClick={() => attendanceMutation.mutate("CHECK_IN")}>
            <CheckCircle2 size={18} />
            Check in
          </button>
        </div>
      </div>

      <div className={styles.metrics}>
        <MetricCard
          label="Membership"
          value={activeMembership?.plan?.name || "None"}
          hint={activeMembership ? <>Expires <DateText value={activeMembership.endDate} mode="date" /></> : "Buy a plan"}
        />
        <MetricCard label="Trainer" value={profile?.assignedTrainer?.user?.name || "Open"} hint="Personal coaching" />
        <MetricCard label="Monthly visits" value={checkIns} hint="Recent history" />
        <MetricCard label="Weight" value={latestProgress?.weightKg ? `${latestProgress.weightKg} kg` : "Not logged"} hint="Progress tracking" />
      </div>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <h2>Profile</h2>
          <form action={submitProfile} className={styles.form}>
            {profile?.image ? <Image src={profile.image} alt={profile.name} width={86} height={86} className={styles.avatar} /> : null}
            <label className="button secondary">
              <Upload size={18} />
              Upload image
              <input type="file" accept="image/*" hidden onChange={uploadImage} />
            </label>
            <input className="input" name="name" defaultValue={profile?.name || ""} placeholder="Name" />
            <input className="input" name="phone" defaultValue={profile?.phone || ""} placeholder="Phone" />
            <input className="input" name="goals" defaultValue={profile?.goals || ""} placeholder="Fitness goals" />
            <input className="input" name="heightCm" defaultValue={profile?.heightCm || ""} placeholder="Height cm" />
            <input className="input" name="weightKg" defaultValue={profile?.weightKg || ""} placeholder="Weight kg" />
            <button className="button brand" disabled={profileMutation.isPending}>
              <Save size={18} />
              Save profile
            </button>
          </form>
        </section>

        <section className={styles.panel}>
          <h2>Attendance</h2>
          <div className={styles.list} id="attendance">
            <button className="button secondary" onClick={() => attendanceMutation.mutate("CHECK_OUT")}>
              <Activity size={18} />
              Check out
            </button>
            {attendance.slice(0, 8).map((item) => (
              <div className={styles.item} key={item.id}>
                <strong>{item.type.replace("_", " ")}</strong>
                <DateText value={item.checkedAt} />
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.panel} id="workouts">
        <h2>Workout plans</h2>
        <div className={styles.list}>
          {workouts.map((plan) => (
            <div className={styles.item} key={plan.id}>
              <div>
                <strong>{plan.dayOfWeek}: {plan.title}</strong>
                <p className="muted">{plan.category} · {plan.difficulty} · {plan.description}</p>
              </div>
              <Dumbbell size={22} />
            </div>
          ))}
        </div>
      </section>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <h2>Buy membership</h2>
          <div className={styles.list}>
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan as any} authed />
            ))}
          </div>
        </section>
        <section className={styles.panel}>
          <h2>Hire trainer</h2>
          <div className={styles.list}>
            {trainers.slice(0, 3).map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer as any} authed />
            ))}
          </div>
        </section>
      </div>

      <div className={styles.grid2}>
        <section className={styles.panel} id="diet">
          <h2>Diet plans</h2>
          <div className={styles.list}>
            {diets.map((diet) => (
              <div className={styles.item} key={diet.id}>
                <div>
                  <strong>{diet.title}</strong>
                  <p className="muted">{diet.calories} kcal · {diet.proteinGrams}g protein · ₹{Number(diet.price).toLocaleString("en-IN")}</p>
                </div>
                <Link className="button secondary" href={`/api/diet-plans/${diet.id}/download`}>
                  PDF
                </Link>
              </div>
            ))}
          </div>
        </section>
        <section className={styles.panel} id="payments">
          <h2>Payment history</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Amount</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {profile?.payments?.map((payment: AnyRecord) => (
                <tr key={payment.id}>
                  <td>{payment.purpose}</td>
                  <td>₹{Number(payment.amount).toLocaleString("en-IN")}</td>
                  <td>
                    <Link href={`/api/payments/${payment.id}/invoice`}>
                      <CreditCard size={17} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
