import { NextRequest } from "next/server";
import { ApiError, apiHandler, ok, requireSession } from "@/lib/api";
import { createMockPaymentId, invoiceNumber } from "@/lib/mock-payment";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export const POST = apiHandler(async (_request: NextRequest, context) => {
  const session = await requireSession();
  const { id } = await (context as Context).params;
  const trainer = await prisma.trainerProfile.findUnique({
    where: { id },
    include: { user: { select: { name: true } } }
  });

  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        userId: session.user.id,
        amount: trainer.monthlyFee,
        purpose: "TRAINER",
        providerPaymentId: createMockPaymentId("rzp_trainer"),
        invoiceNumber: invoiceNumber(),
        metadata: { trainerId: trainer.id, trainerName: trainer.user.name, providerMode: "test" }
      }
    });

    const user = await tx.user.update({
      where: { id: session.user.id },
      data: { assignedTrainerId: trainer.id },
      include: { assignedTrainer: { include: { user: { select: { name: true } } } } }
    });

    await tx.notification.create({
      data: {
        userId: session.user.id,
        title: "Trainer hired",
        body: `${trainer.user.name} is now assigned as your personal trainer.`
      }
    });

    return { user, payment };
  });

  return ok(result, { status: 201 });
});
