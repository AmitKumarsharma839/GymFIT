import styles from "../public.module.css";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">Contact</span>
          <h1>Book a facility tour or ask about onboarding.</h1>
          <p>Use the form to simulate an inquiry. In production, connect this to Resend, SendGrid, or your CRM.</p>
        </div>
      </header>
      <section className="section">
        <div className="container">
          <form className={styles.form}>
            <input className="input" name="name" placeholder="Full name" />
            <input className="input" name="email" type="email" placeholder="Email address" />
            <select className="select" name="topic" defaultValue="membership">
              <option value="membership">Membership</option>
              <option value="trainer">Personal training</option>
              <option value="enterprise">Gym software demo</option>
            </select>
            <textarea className="textarea" name="message" placeholder="Message" />
            <button className="button brand" type="button">
              Send inquiry
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
