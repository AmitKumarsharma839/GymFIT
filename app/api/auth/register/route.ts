import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";

export const POST = apiHandler(async (request: NextRequest) => {
  const input = await jsonBody(request, registerSchema);
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return ok({ error: "Email is already registered" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash: await bcrypt.hash(input.password, 12),
      role: "MEMBER",
      emailVerified: new Date()
    },
    select: { id: true, name: true, email: true, role: true }
  });

  return ok({ user, message: "Account created. Mock email validation completed." }, { status: 201 });
}, { limit: 15 });
