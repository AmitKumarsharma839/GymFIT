import Link from "next/link";
import { RegisterForm } from "./register-form";
import styles from "../auth.module.css";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <main className={styles.wrap}>
      <section className={styles.panel}>
        <span className="eyebrow">Create account</span>
        <h1>Join FitForge</h1>
        <p>Create a member account, then buy a membership, hire a trainer, or purchase a diet plan.</p>
        <RegisterForm />
        <p>
          Already registered? <Link href="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
