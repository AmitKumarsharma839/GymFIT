"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import styles from "../auth.module.css";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setError("");
    setLoading(true);
    const payload = {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password"))
    };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Registration failed");
      setLoading(false);
      return;
    }

    await signIn("credentials", { email: payload.email, password: payload.password, redirect: false });
    setLoading(false);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form action={submit} className={styles.form}>
      <input className="input" name="name" placeholder="Full name" required />
      <input className="input" name="email" type="email" placeholder="Email address" required />
      <input className="input" name="password" type="password" minLength={8} placeholder="Password" required />
      {error ? <span className={styles.error}>{error}</span> : null}
      <button className="button brand" disabled={loading}>
        <UserPlus size={18} />
        {loading ? "Creating" : "Create account"}
      </button>
    </form>
  );
}
