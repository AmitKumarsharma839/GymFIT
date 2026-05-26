import { getServerSession } from "next-auth";
import { TrainerCard } from "@/components/TrainerCard";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "../public.module.css";

export const metadata = { title: "Trainers" };
export const dynamic = "force-dynamic";

export default async function TrainersPage() {
  const [trainers, session] = await Promise.all([
    prisma.trainerProfile.findMany({
      include: {
        user: { select: { name: true, image: true } },
        reviews: { include: { user: { select: { name: true } } }, take: 1, orderBy: { createdAt: "desc" } }
      },
      orderBy: { rating: "desc" }
    }),
    getServerSession(authOptions)
  ]);

  return (
    <main>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">Coaching bench</span>
          <h1>Browse trainers, compare specializations, and hire monthly coaching.</h1>
          <p>Trainer payments are mocked in test mode while assignments are saved to the member profile.</p>
        </div>
      </header>
      <section className="section">
        <div className={`container ${styles.cards3}`}>
          {trainers.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} authed={Boolean(session)} />
          ))}
        </div>
      </section>
    </main>
  );
}
