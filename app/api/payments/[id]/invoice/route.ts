import PDFDocument from "pdfkit";
import { NextRequest } from "next/server";
import { ApiError, apiHandler, requireSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

async function pdfBuffer(build: (doc: PDFKit.PDFDocument) => void) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));
  build(doc);
  doc.end();
  return done;
}

export const GET = apiHandler(async (_request: NextRequest, context) => {
  const session = await requireSession();
  const { id } = await (context as Context).params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true } } }
  });

  if (!payment || (session.user.role !== "ADMIN" && payment.userId !== session.user.id)) {
    throw new ApiError(404, "Invoice not found");
  }

  const buffer = await pdfBuffer((doc) => {
    doc.fontSize(22).text("FitForge Gym Invoice");
    doc.moveDown();
    doc.fontSize(12).text(`Invoice: ${payment.invoiceNumber}`);
    doc.text(`Customer: ${payment.user.name} (${payment.user.email})`);
    doc.text(`Purpose: ${payment.purpose}`);
    doc.text(`Amount: ${payment.currency} ${payment.amount}`);
    doc.text(`Status: ${payment.status}`);
    doc.text(`Generated: ${new Date().toLocaleString()}`);
    doc.moveDown();
    doc.text("Payment provider is mocked in test mode for local development.");
  });

  return new Response(new Uint8Array(buffer), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${payment.invoiceNumber}.pdf"`
    }
  });
});
