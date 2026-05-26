import { NextRequest } from "next/server";
import { apiHandler, jsonBody, ok } from "@/lib/api";
import { forgotPasswordSchema } from "@/lib/validations";

export const POST = apiHandler(async (request: NextRequest) => {
  await jsonBody(request, forgotPasswordSchema);
  return ok({
    message: "If an account exists, a mock password reset email has been queued."
  });
}, { limit: 10 });
