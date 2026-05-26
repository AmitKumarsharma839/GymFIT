import { NextRequest } from "next/server";
import { ApiError, apiHandler, ok, requireSession } from "@/lib/api";
import { createMockPaymentId, invoiceNumber } from "@/lib/mock-payment";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export const POST = apiHandler(async (_request: NextRequest, context) => {
  const session = await requireSession();
  const { id } = await (context as Context).params;
  const dietPlan = await prisma.dietPlan.findUnique({ where: { id } });

  if (!dietPlan) {
    throw new ApiError(404, "Diet plan not found");
  }

  const purchase = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        userId: session.user.id,
        amount: dietPlan.price,
        purpose: "DIET_PLAN",
        providerPaymentId: createMockPaymentId("rzp_diet"),
        invoiceNumber: invoiceNumber(),
        metadata: { dietPlanId: dietPlan.id, dietPlanTitle: dietPlan.title, providerMode: "test" }
      }
    });

    return tx.dietPlanPurchase.upsert({
      where: { userId_dietPlanId: { userId: session.user.id, dietPlanId: dietPlan.id } },
      update: { paymentId: payment.id },
      create: { userId: session.user.id, dietPlanId: dietPlan.id, paymentId: payment.id },
      include: { dietPlan: true, payment: true }
    });
  });

  return ok({ purchase }, { status: 201 });
});
