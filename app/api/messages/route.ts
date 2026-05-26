import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { messageSchema } from "@/lib/validations";

export const GET = apiHandler(async () => {
  const session = await requireSession();
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: session.user.id }, { receiverId: session.user.id }] },
    include: {
      sender: { select: { name: true, image: true } },
      receiver: { select: { name: true, image: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 80
  });
  return ok({ messages });
});

export const POST = apiHandler(async (request: NextRequest) => {
  const session = await requireSession();
  const input = await jsonBody(request, messageSchema);
  const message = await prisma.message.create({
    data: { senderId: session.user.id, receiverId: input.receiverId, body: input.body },
    include: {
      sender: { select: { name: true } },
      receiver: { select: { name: true } }
    }
  });
  return ok({ message }, { status: 201 });
});
