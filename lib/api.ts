import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { ZodError, ZodType } from "zod";
import { authOptions } from "@/lib/auth";
import { rateLimit, sanitizeInput } from "@/lib/security";
import type { Role } from "@/generated/prisma/enums";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export async function jsonBody<T>(request: NextRequest, schema: ZodType<T>) {
  const body = sanitizeInput(await request.json());
  return schema.parse(body);
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export async function requireSession(roles?: Role[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new ApiError(401, "Authentication required");
  }

  if (roles?.length && !roles.includes(session.user.role)) {
    throw new ApiError(403, "You do not have permission to perform this action");
  }

  return session;
}

export function apiHandler(
  handler: (request: NextRequest, context?: unknown) => Promise<Response>,
  options: { limit?: number } = {}
) {
  return async (request: NextRequest, context?: unknown) => {
    try {
      const limit = rateLimit(request, options.limit ?? 80);
      if (!limit.ok) {
        return ok({ error: "Too many requests" }, { status: 429 });
      }

      return await handler(request, context);
    } catch (error) {
      if (error instanceof ApiError) {
        return ok({ error: error.message }, { status: error.status });
      }

      if (error instanceof ZodError) {
        return ok(
          { error: "Validation failed", issues: error.issues.map((issue) => issue.message) },
          { status: 422 }
        );
      }

      console.error(error);
      return ok({ error: "Unexpected server error" }, { status: 500 });
    }
  };
}
