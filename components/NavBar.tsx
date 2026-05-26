"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Dumbbell, LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./nav.module.css";

const links = [
  ["About", "/about"],
  ["Trainers", "/trainers"],
  ["Pricing", "/pricing"],
  ["Diet Plans", "/diet-plans"],
  ["Contact", "/contact"]
];

export function NavBar() {
  const { data: session } = useSession();
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "light";
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.dataset.theme = next;
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="FitForge home">
          <Dumbbell size={22} />
          <span>FitForge</span>
        </Link>
        <nav className={styles.links}>
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className={styles.actions}>
          <button className={styles.iconButton} onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {session?.user ? (
            <>
              <Link className="button secondary" href={session.user.role === "ADMIN" ? "/admin" : "/dashboard"}>
                Dashboard
              </Link>
              <button className={styles.iconButton} onClick={() => signOut({ callbackUrl: "/" })} aria-label="Sign out" title="Sign out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link className="button brand" href="/login">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
