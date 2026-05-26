import PDFDocument from "pdfkit";
import { NextRequest } from "next/server";
import { ApiError, apiHandler } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

async function renderDietPdf(title: string, lines: string[]) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));
  doc.fontSize(22).text(title);
  doc.moveDown();
  lines.forEach((line) => doc.fontSize(12).text(line));
  doc.end();
  return done;
}

export const GET = apiHandler(async (_request: NextRequest, context) => {
  const { id } = await (context as Context).params;
  const plan = await prisma.dietPlan.findUnique({ where: { id } });

  if (!plan) {
    throw new ApiError(404, "Diet chart not found");
  }

  const schedule = plan.mealSchedule as Record<string, string>;
  const buffer = await renderDietPdf(plan.title, [
    plan.description,
    `Calories: ${plan.calories}`,
    `Macros: ${plan.proteinGrams}g protein / ${plan.carbsGrams}g carbs / ${plan.fatGrams}g fat`,
    ...Object.entries(schedule).map(([meal, value]) => `${meal}: ${value}`)
  ]);

  return new Response(new Uint8Array(buffer), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${plan.title.toLowerCase().replaceAll(" ", "-")}.pdf"`
    }
  });
});
