"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dumbbell } from "lucide-react";
import styles from "../auth.module.css";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function submit(formData: FormData) {
    setError("");
    setLoading(true);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const result = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.refresh();
    router.push("/dashboard");
  }

  async function forgotPassword(formData: FormData) {
    const email = String(formData.get("email"));
    if (!email) {
      setError("Enter your email first");
      return;
    }
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email })
    });
    setForgot(true);
  }

  return (
    <form action={submit} className={styles.form}>
      <input className="input" name="email" type="email" placeholder="Email address" required />
      <input className="input" name="password" type="password" placeholder="Password" required />
      {error ? <span className={styles.error}>{error}</span> : null}
      {forgot ? <span className="muted">Mock reset email queued.</span> : null}
      <button className="button brand" disabled={loading}>
        <Dumbbell size={18} />
        {loading ? "Logging in" : "Login"}
      </button>
      <button className="button secondary" type="button" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
        Continue with Google
      </button>
      <button className="button secondary" type="submit" formAction={forgotPassword}>
        Forgot password
      </button>
    </form>
  );
}
