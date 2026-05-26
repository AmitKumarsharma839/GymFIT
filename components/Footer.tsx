import Link from "next/link";
import styles from "./footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <strong>FitForge</strong>
          <p>Memberships, coaching, nutrition, attendance, and payments in one gym operating system.</p>
        </div>
        <div className={styles.links}>
          <Link href="/pricing">Pricing</Link>
          <Link href="/trainers">Trainers</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
