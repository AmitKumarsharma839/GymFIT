import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { addDays } from "date-fns";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/gym?schema=public"
});
const prisma = new PrismaClient({ adapter });

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@fitforge.local" },
    update: {},
    create: {
      name: "Aarav Admin",
      email: "admin@fitforge.local",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      image: image("photo-1571019614242-c5c5dee9f50b")
    }
  });

  const trainerUsers = await Promise.all(
    [
      ["Maya Singh", "maya.trainer@fitforge.local", "Strength & Conditioning", "Powerlifting coach with mobility-first programming.", "photo-1599058917212-d750089bc07e", 7, 8500],
      ["Kabir Mehta", "kabir.trainer@fitforge.local", "HIIT & Fat Loss", "Metabolic conditioning specialist for busy professionals.", "photo-1574680178050-55c6a6a96e0a", 5, 7200],
      ["Sara Khan", "sara.trainer@fitforge.local", "Yoga & Rehab", "Corrective exercise coach focused on pain-free movement.", "photo-1603988363607-e1e4a66962c6", 8, 9000]
    ].map(async ([name, email, specialization, bio, photo, experience, monthlyFee]) => {
      const user = await prisma.user.upsert({
        where: { email: String(email) },
        update: {},
        create: {
          name: String(name),
          email: String(email),
          passwordHash,
          role: "TRAINER",
          emailVerified: new Date(),
          image: image(String(photo))
        }
      });

      return prisma.trainerProfile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          specialization: String(specialization),
          experience: Number(experience),
          bio: String(bio),
          monthlyFee: Number(monthlyFee),
          rating: 4.7,
          profileImage: user.image
        }
      });
    })
  );

  const member = await prisma.user.upsert({
    where: { email: "member@fitforge.local" },
    update: {},
    create: {
      name: "Riya Member",
      email: "member@fitforge.local",
      passwordHash,
      role: "MEMBER",
      emailVerified: new Date(),
      phone: "+91 98765 43210",
      goals: "Build lean muscle and improve stamina",
      heightCm: 168,
      weightKg: 64.5,
      assignedTrainerId: trainerUsers[0].id,
      image: image("photo-1544005313-94ddf0286df2")
    }
  });

  const plans = await Promise.all(
    [
      ["Monthly", "monthly", 2499, 30, false, ["Unlimited gym access", "Locker support", "One body composition scan"]],
      ["Quarterly", "quarterly", 6499, 90, true, ["Unlimited gym access", "Two trainer consultations", "Attendance analytics", "Steam access"]],
      ["Half-Yearly", "half-yearly", 11999, 180, false, ["Unlimited gym access", "Four trainer consultations", "Diet starter kit", "Guest pass"]],
      ["Yearly", "yearly", 21999, 365, false, ["Unlimited gym access", "Monthly assessments", "Priority classes", "Merch welcome kit"]]
    ].map(([name, slug, price, durationDays, highlighted, features]) =>
      prisma.membershipPlan.upsert({
        where: { slug: String(slug) },
        update: {},
        create: {
          name: String(name),
          slug: String(slug),
          price: Number(price),
          durationDays: Number(durationDays),
          highlighted: Boolean(highlighted),
          features: features as string[]
        }
      })
    )
  );

  const membershipPayment = await prisma.payment.upsert({
    where: { providerPaymentId: "mock_membership_riya" },
    update: {},
    create: {
      userId: member.id,
      providerPaymentId: "mock_membership_riya",
      amount: plans[1].price,
      purpose: "MEMBERSHIP",
      invoiceNumber: "INV-DEMO-0001",
      metadata: { plan: "Quarterly" }
    }
  });

  await prisma.membershipSubscription.upsert({
    where: { paymentId: membershipPayment.id },
    update: {},
    create: {
      userId: member.id,
      planId: plans[1].id,
      startDate: new Date(),
      endDate: addDays(new Date(), plans[1].durationDays),
      paymentId: membershipPayment.id
    }
  });

  const dietPlan = await prisma.dietPlan.upsert({
    where: { id: "demo-diet-lean-muscle" },
    update: {},
    create: {
      id: "demo-diet-lean-muscle",
      title: "Lean Muscle Builder",
      description: "High-protein Indian meal plan with structured pre and post-workout meals.",
      price: 1499,
      calories: 2350,
      proteinGrams: 155,
      carbsGrams: 255,
      fatGrams: 68,
      trainerId: trainerUsers[0].id,
      samplePdfUrl: "/api/diet-plans/demo-diet-lean-muscle/download",
      mealSchedule: {
        breakfast: "Paneer bhurji, millet toast, fruit",
        lunch: "Chicken tikka bowl, rice, salad",
        snack: "Greek yogurt, banana, almonds",
        dinner: "Dal, quinoa, sauteed vegetables"
      }
    }
  });

  await prisma.dietPlan.createMany({
    data: [
      {
        title: "Fat Loss Reset",
        description: "Calorie-controlled plan with high fiber and simple weekly prep.",
        price: 999,
        calories: 1750,
        proteinGrams: 125,
        carbsGrams: 165,
        fatGrams: 52,
        trainerId: trainerUsers[1].id,
        samplePdfUrl: "/api/diet-plans/sample/download",
        mealSchedule: { breakfast: "Oats and whey", lunch: "Rajma salad bowl", snack: "Sprouts chaat", dinner: "Fish curry and vegetables" }
      },
      {
        title: "Performance Vegan",
        description: "Plant-forward plan for training days with complete amino acid pairing.",
        price: 1299,
        calories: 2200,
        proteinGrams: 135,
        carbsGrams: 280,
        fatGrams: 58,
        trainerId: trainerUsers[2].id,
        samplePdfUrl: "/api/diet-plans/sample/download",
        mealSchedule: { breakfast: "Tofu scramble", lunch: "Chickpea rice bowl", snack: "Peanut smoothie", dinner: "Soy curry and roti" }
      }
    ],
    skipDuplicates: true
  });

  await prisma.workoutPlan.createMany({
    data: [
      {
        title: "Push Strength Day",
        description: "Chest, shoulder, and triceps progression.",
        category: "Strength",
        difficulty: "INTERMEDIATE",
        dayOfWeek: "Monday",
        userId: member.id,
        trainerId: trainerUsers[0].id,
        imageUrl: image("photo-1534367610401-9f5ed68180aa"),
        videoUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4",
        progressGoal: "Add 2.5kg to bench press every two weeks.",
        exercises: [
          { name: "Bench press", sets: 4, reps: "6-8" },
          { name: "Incline dumbbell press", sets: 3, reps: "10" },
          { name: "Overhead press", sets: 3, reps: "8" }
        ]
      },
      {
        title: "Conditioning Circuit",
        description: "Full-body metabolic conditioning.",
        category: "HIIT",
        difficulty: "BEGINNER",
        dayOfWeek: "Wednesday",
        trainerId: trainerUsers[1].id,
        imageUrl: image("photo-1517963628607-235ccdd5476c"),
        exercises: [
          { name: "Battle ropes", sets: 5, reps: "30 sec" },
          { name: "Kettlebell swings", sets: 5, reps: "15" },
          { name: "Air bike", sets: 5, reps: "45 sec" }
        ]
      }
    ],
    skipDuplicates: true
  });

  await prisma.attendance.createMany({
    data: Array.from({ length: 10 }).flatMap((_, index) => {
      const day = addDays(new Date(), -index);
      return [
        { userId: member.id, type: "CHECK_IN", checkedAt: new Date(day.setHours(7, 30, 0, 0)) },
        { userId: member.id, type: "CHECK_OUT", checkedAt: new Date(day.setHours(8, 45, 0, 0)) }
      ];
    }),
    skipDuplicates: true
  });

  await prisma.progressTracking.createMany({
    data: [
      { userId: member.id, weightKg: 66.2, bodyFat: 24.5, waistCm: 78, notes: "Baseline" },
      { userId: member.id, weightKg: 64.5, bodyFat: 22.8, waistCm: 75, notes: "Improved stamina and consistency" }
    ],
    skipDuplicates: true
  });

  await prisma.review.upsert({
    where: { userId_trainerId: { userId: member.id, trainerId: trainerUsers[0].id } },
    update: {},
    create: {
      userId: member.id,
      trainerId: trainerUsers[0].id,
      rating: 5,
      comment: "Clear coaching, great weekly check-ins, and realistic programming."
    }
  });

  await prisma.notification.createMany({
    data: [
      { userId: member.id, title: "Membership active", body: "Your quarterly membership is active." },
      { userId: admin.id, title: "Demo data ready", body: "Seeded trainers, plans, payments, and attendance." }
    ],
    skipDuplicates: true
  });

  await prisma.dietPlanPurchase.upsert({
    where: { userId_dietPlanId: { userId: member.id, dietPlanId: dietPlan.id } },
    update: {},
    create: { userId: member.id, dietPlanId: dietPlan.id }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
