import Link from "next/link";
import { Activity, CreditCard, Dumbbell, LayoutDashboard, Salad, Users } from "lucide-react";
import styles from "./dashboard-shell.module.css";

const memberLinks = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["Workouts", "/dashboard#workouts", Dumbbell],
  ["Diet", "/dashboard#diet", Salad],
  ["Attendance", "/dashboard#attendance", Activity],
  ["Payments", "/dashboard#payments", CreditCard]
];

const adminLinks = [
  ["Analytics", "/admin", LayoutDashboard],
  ["Users", "/admin#users", Users],
  ["Payments", "/admin#payments", CreditCard],
  ["Attendance", "/admin#attendance", Activity]
];

export function DashboardShell({
  children,
  admin = false
}: {
  children: React.ReactNode;
  admin?: boolean;
}) {
  const links = admin ? adminLinks : memberLinks;

  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <strong>{admin ? "Admin Panel" : "Member Hub"}</strong>
        <nav>
          {links.map(([label, href, Icon]) => (
            <Link key={href as string} href={href as string}>
              <Icon size={18} />
              {label as string}
            </Link>
          ))}
        </nav>
      </aside>
      <section className={styles.content}>{children}</section>
    </main>
  );
}
