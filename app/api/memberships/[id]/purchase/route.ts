import { addDays } from "date-fns";
import { NextRequest } from "next/server";
import { ApiError, apiHandler, ok, requireSession } from "@/lib/api";
import { createMockPaymentId, invoiceNumber } from "@/lib/mock-payment";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export const POST = apiHandler(async (_request: NextRequest, context) => {
  const session = await requireSession();
  const { id } = await (context as Context).params;
  const plan = await prisma.membershipPlan.findUnique({ where: { id } });

  if (!plan) {
    throw new ApiError(404, "Membership plan not found");
  }

  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        userId: session.user.id,
        amount: plan.price,
        purpose: "MEMBERSHIP",
        providerPaymentId: createMockPaymentId("rzp_membership"),
        invoiceNumber: invoiceNumber(),
        metadata: { planId: plan.id, planName: plan.name, providerMode: "test" }
      }
    });

    const subscription = await tx.membershipSubscription.create({
      data: {
        userId: session.user.id,
        planId: plan.id,
        startDate: new Date(),
        endDate: addDays(new Date(), plan.durationDays),
        paymentId: payment.id
      },
      include: { plan: true, payment: true }
    });

    await tx.notification.create({
      data: {
        userId: session.user.id,
        title: "Membership purchased",
        body: `${plan.name} plan is active until ${subscription.endDate.toDateString()}.`
      }
    });

    return subscription;
  });

  return ok({ subscription: result }, { status: 201 });
});
