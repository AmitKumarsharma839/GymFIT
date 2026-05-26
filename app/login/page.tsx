import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "./login-form";
import styles from "../auth.module.css";

export const metadata = { title: "Login" };

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <main className={styles.wrap}>
      <section className={styles.panel}>
        <span className="eyebrow">Welcome back</span>
        <h1>Log in to FitForge</h1>
        <p>Demo users use <strong>Password@123</strong>: admin@fitforge.local, member@fitforge.local, or any trainer email.</p>
        <LoginForm />
        <p>
          New here? <Link href="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
