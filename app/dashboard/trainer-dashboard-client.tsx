"use client";

import { useMutation } from "@tanstack/react-query";
import { Activity, MessageSquare, Salad, Send, Upload } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { useToast } from "@/components/Providers";
import { apiClient } from "@/services/api-client";
import styles from "./dashboard.module.css";

type AnyRecord = Record<string, any>;

export function TrainerDashboardClient({
  trainer,
  messages
}: {
  trainer: AnyRecord | null;
  messages: AnyRecord[];
}) {
  const { notify } = useToast();
  const users = trainer?.assignedUsers || [];

  const attendanceMutation = useMutation({
    mutationFn: (payload: AnyRecord) =>
      apiClient("/api/attendance", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => notify("Attendance marked"),
    onError: (error) => notify(error.message, "error")
  });

  const workoutMutation = useMutation({
    mutationFn: (payload: AnyRecord) =>
      apiClient("/api/workout-plans", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => notify("Workout plan uploaded"),
    onError: (error) => notify(error.message, "error")
  });

  const dietMutation = useMutation({
    mutationFn: (payload: AnyRecord) =>
      apiClient("/api/diet-plans", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => notify("Diet plan uploaded"),
    onError: (error) => notify(error.message, "error")
  });

  const messageMutation = useMutation({
    mutationFn: (payload: AnyRecord) =>
      apiClient("/api/messages", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => notify("Message sent"),
    onError: (error) => notify(error.message, "error")
  });

  function createWorkout(formData: FormData) {
    workoutMutation.mutate({
      title: String(formData.get("title")),
      description: String(formData.get("description")),
      category: String(formData.get("category")),
      difficulty: String(formData.get("difficulty")),
      dayOfWeek: String(formData.get("dayOfWeek")),
      userId: String(formData.get("userId")) || null,
      exercises: [
        { name: String(formData.get("exercise1")), sets: 4, reps: "8-10" },
        { name: String(formData.get("exercise2")), sets: 3, reps: "12" }
      ]
    });
  }

  function createDiet(formData: FormData) {
    dietMutation.mutate({
      title: String(formData.get("title")),
      description: String(formData.get("description")),
      price: Number(formData.get("price")),
      calories: Number(formData.get("calories")),
      proteinGrams: Number(formData.get("proteinGrams")),
      carbsGrams: Number(formData.get("carbsGrams")),
      fatGrams: Number(formData.get("fatGrams")),
      mealSchedule: {
        breakfast: String(formData.get("breakfast")),
        lunch: String(formData.get("lunch")),
        dinner: String(formData.get("dinner"))
      }
    });
  }

  function sendMessage(formData: FormData) {
    messageMutation.mutate({
      receiverId: String(formData.get("receiverId")),
      body: String(formData.get("body"))
    });
  }

  if (!trainer) {
    return (
      <section className={styles.panel}>
        <h1>Trainer profile needed</h1>
        <p className="muted">An admin needs to create a trainer profile for this account.</p>
      </section>
    );
  }

  return (
    <>
      <div className={styles.header}>
        <div>
          <span className="eyebrow">Trainer dashboard</span>
          <h1>{trainer.user.name}</h1>
          <p className="muted">{trainer.specialization} · {trainer.experience}+ years · ₹{Number(trainer.monthlyFee).toLocaleString("en-IN")}/mo</p>
        </div>
      </div>

      <div className={styles.metrics}>
        <MetricCard label="Assigned members" value={users.length} hint="Active coaching roster" />
        <MetricCard label="Workout plans" value={trainer.workoutPlans.length} hint="Uploaded plans" />
        <MetricCard label="Diet plans" value={trainer.dietPlans.length} hint="Nutrition products" />
        <MetricCard label="Rating" value={Number(trainer.rating).toFixed(1)} hint="Member reviews" />
      </div>

      <section className={styles.panel}>
        <h2>Assigned users</h2>
        <div className={styles.list}>
          {users.map((user: AnyRecord) => (
            <div className={styles.item} key={user.id}>
              <div>
                <strong>{user.name}</strong>
                <p className="muted">{user.email} · {user.memberships[0]?.plan?.name || "No active plan"}</p>
              </div>
              <button
                className="button secondary"
                onClick={() => attendanceMutation.mutate({ userId: user.id, type: "CHECK_IN", note: "Marked by trainer" })}
              >
                <Activity size={18} />
                Mark
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <h2>Upload workout plan</h2>
          <form action={createWorkout} className={styles.form}>
            <input className="input" name="title" placeholder="Plan title" required />
            <input className="input" name="description" placeholder="Description" required />
            <input className="input" name="category" placeholder="Category" required />
            <select className="select" name="difficulty" defaultValue="BEGINNER">
              <option>BEGINNER</option>
              <option>INTERMEDIATE</option>
              <option>ADVANCED</option>
            </select>
            <input className="input" name="dayOfWeek" placeholder="Day of week" required />
            <select className="select" name="userId" defaultValue="">
              <option value="">General plan</option>
              {users.map((user: AnyRecord) => (
                <option value={user.id} key={user.id}>{user.name}</option>
              ))}
            </select>
            <input className="input" name="exercise1" placeholder="Exercise 1" required />
            <input className="input" name="exercise2" placeholder="Exercise 2" required />
            <button className="button brand">
              <Upload size={18} />
              Upload workout
            </button>
          </form>
        </section>

        <section className={styles.panel}>
          <h2>Create diet plan</h2>
          <form action={createDiet} className={styles.form}>
            <input className="input" name="title" placeholder="Plan title" required />
            <input className="input" name="description" placeholder="Description" required />
            <input className="input" name="price" type="number" placeholder="Price" required />
            <input className="input" name="calories" type="number" placeholder="Calories" required />
            <input className="input" name="proteinGrams" type="number" placeholder="Protein grams" required />
            <input className="input" name="carbsGrams" type="number" placeholder="Carbs grams" required />
            <input className="input" name="fatGrams" type="number" placeholder="Fat grams" required />
            <input className="input" name="breakfast" placeholder="Breakfast" required />
            <input className="input" name="lunch" placeholder="Lunch" required />
            <input className="input" name="dinner" placeholder="Dinner" required />
            <button className="button brand">
              <Salad size={18} />
              Create diet
            </button>
          </form>
        </section>
      </div>

      <section className={styles.panel}>
        <h2>Messages</h2>
        <form action={sendMessage} className={styles.form}>
          <select className="select" name="receiverId" required>
            {users.map((user: AnyRecord) => (
              <option value={user.id} key={user.id}>{user.name}</option>
            ))}
          </select>
          <textarea className="textarea" name="body" placeholder="Write a message" required />
          <button className="button brand">
            <Send size={18} />
            Send message
          </button>
        </form>
        <div className={styles.list}>
          {messages.map((message) => (
            <div className={styles.item} key={message.id}>
              <MessageSquare size={18} />
              <span><strong>{message.sender.name}</strong> to {message.receiver.name}: {message.body}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
