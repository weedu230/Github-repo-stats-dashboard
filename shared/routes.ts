import { z } from "zod";
import { repoStatsSchema, users } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: "GET" as const,
      path: "/api/auth/github" as const,
      responses: {}, // Redirects
    },
    callback: {
      method: "GET" as const,
      path: "/api/auth/github/callback" as const,
      input: z.object({
        code: z.string(),
      }),
      responses: {}, // Redirects or JSON with token
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout" as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/user" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  stats: {
    get: {
      method: "GET" as const,
      path: "/api/stats" as const,
      responses: {
        200: repoStatsSchema,
        401: errorSchemas.unauthorized,
        500: errorSchemas.internal,
      },
    },
  },
};
