import Link from "next/link";
import Image from "next/image";
import { Activity, BarChart3, CreditCard, ShieldCheck } from "lucide-react";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      <main className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <span className="eyebrow">Gym operating system</span>
            <h1>FitForge</h1>
            <p>
              Manage memberships, trainers, nutrition, attendance, payments, and member progress from one fast,
              role-aware web application.
            </p>
            <div className={styles.heroActions}>
              <Link className="button brand" href="/register">
                Start free
              </Link>
              <Link className="button secondary" href="/pricing">
                View plans
              </Link>
            </div>
          </div>
        </div>
      </main>

      <section className="container">
        <div className={styles.stats}>
          {[
            ["4", "Membership plans"],
            ["24/7", "Member portal"],
            ["100%", "Mock payment flow"],
            ["3", "Role dashboards"]
          ].map(([value, label]) => (
            <div className={styles.stat} key={label}>
              <strong>{value}</strong>
              <span className="muted">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className={`container ${styles.split}`}>
          <div>
            <span className="eyebrow">Built for daily gym operations</span>
            <h2>Everything from check-in to coaching lives in one place.</h2>
            <p className="muted">
              FitForge combines a public website, authenticated member flows, trainer tools, admin analytics,
              invoices, and Prisma-backed data models ready for Neon or Supabase PostgreSQL.
            </p>
          </div>
          <div className={styles.imagePanel}>
            <Image
              src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80"
              alt="Modern gym floor"
              fill
              sizes="(max-width: 880px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`container ${styles.featureGrid}`}>
          {[
            [ShieldCheck, "Secure roles", "Admin, trainer, and member routes are protected with JWT sessions."],
            [CreditCard, "Payments", "Mock Razorpay-style test payments create invoices for every purchase."],
            [Activity, "Attendance", "Members check in and out while admins monitor monthly activity."],
            [BarChart3, "Analytics", "Dashboard cards and charts summarize revenue, users, and activity."],
            [Activity, "Progress", "Track body metrics, active subscriptions, trainer assignment, and plans."],
            [ShieldCheck, "Production setup", "Environment examples, Prisma config, and Vercel deployment docs included."]
          ].map(([Icon, title, text]) => (
            <article className={styles.feature} key={title as string}>
              <Icon size={24} />
              <h3>{title as string}</h3>
              <p>{text as string}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
