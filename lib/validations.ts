import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.email(),
  password: z.string().min(8).max(100)
});

export const forgotPasswordSchema = z.object({
  email: z.email()
});

export const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(30).optional().nullable(),
  bio: z.string().max(600).optional().nullable(),
  goals: z.string().max(600).optional().nullable(),
  heightCm: z.coerce.number().int().positive().max(260).optional().nullable(),
  weightKg: z.coerce.number().positive().max(400).optional().nullable(),
  image: z.string().max(200000).optional().nullable()
});

export const membershipSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  price: z.coerce.number().positive(),
  durationDays: z.coerce.number().int().positive(),
  features: z.array(z.string().min(2)),
  highlighted: z.boolean().optional()
});

export const trainerSchema = z.object({
  userId: z.string().min(1),
  specialization: z.string().min(2),
  experience: z.coerce.number().int().min(0),
  bio: z.string().min(10),
  monthlyFee: z.coerce.number().positive(),
  profileImage: z.string().url().optional()
});

export const paymentSchema = z.object({
  amount: z.coerce.number().positive(),
  purpose: z.enum(["MEMBERSHIP", "TRAINER", "DIET_PLAN"]),
  metadata: z.record(z.string(), z.unknown()).optional()
});

export const attendanceSchema = z.object({
  type: z.enum(["CHECK_IN", "CHECK_OUT"]),
  note: z.string().max(300).optional(),
  userId: z.string().optional()
});

export const workoutSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(8),
  category: z.string().min(2),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  dayOfWeek: z.string().min(3),
  videoUrl: z.url().optional().nullable(),
  imageUrl: z.url().optional().nullable(),
  exercises: z.array(z.object({ name: z.string(), sets: z.number(), reps: z.string() })),
  progressGoal: z.string().optional().nullable(),
  userId: z.string().optional().nullable()
});

export const dietPlanSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(8),
  price: z.coerce.number().positive(),
  calories: z.coerce.number().int().positive(),
  proteinGrams: z.coerce.number().int().nonnegative(),
  carbsGrams: z.coerce.number().int().nonnegative(),
  fatGrams: z.coerce.number().int().nonnegative(),
  mealSchedule: z.record(z.string(), z.string())
});

export const reviewSchema = z.object({
  trainerId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(4).max(600)
});

export const messageSchema = z.object({
  receiverId: z.string().min(1),
  body: z.string().min(1).max(1200)
});
