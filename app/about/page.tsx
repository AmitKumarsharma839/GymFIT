import styles from "../public.module.css";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">About FitForge</span>
          <h1>A gym management platform shaped around real member journeys.</h1>
          <p>
            The application connects front desk operations, coaching workflows, nutrition purchases, attendance,
            payments, and reporting without forcing teams into separate tools.
          </p>
        </div>
      </header>
      <section className="section">
        <div className={`container ${styles.cards3}`}>
          {[
            ["Operators", "Admins get clean CRUD surfaces, analytics, revenue summaries, and attendance visibility."],
            ["Coaches", "Trainers can manage assigned members, upload plans, track attendance, and exchange messages."],
            ["Members", "Members can subscribe, hire coaches, purchase diet plans, download charts, and track progress."]
          ].map(([title, body]) => (
            <article className={styles.panel} key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
