import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { createMockPaymentId, invoiceNumber } from "@/lib/mock-payment";
import { prisma } from "@/lib/prisma";
import { paymentSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const session = await requireSession();
  const where = session.user.role === "ADMIN" ? {} : { userId: session.user.id };
  const payments = await prisma.payment.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" }
  });
  return ok({ payments });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession();
  const input = await jsonBody(request, paymentSchema);
  const payment = await prisma.payment.create({
    data: {
      userId: session.user.id,
      amount: input.amount,
      purpose: input.purpose,
      providerPaymentId: createMockPaymentId("rzp_direct"),
      invoiceNumber: invoiceNumber(),
      metadata: { ...input.metadata, providerMode: "test" }
    }
  });

  return ok({ payment }, { status: 201 });
});
