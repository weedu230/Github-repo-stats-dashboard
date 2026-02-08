import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  githubId: integer("github_id").notNull().unique(),
  username: text("username").notNull(),
  avatarUrl: text("avatar_url"),
  accessToken: text("access_token"), // Storing securely (in real app, encrypt this)
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Types for the Dashboard Stats
export const repoStatsSchema = z.object({
  totalRepos: z.number(),
  totalOpenIssues: z.number(),
  totalOpenPRs: z.number(),
  totalStars: z.number(),
  recentCommits: z.array(z.object({
    repoName: z.string(),
    message: z.string(),
    date: z.string(),
    url: z.string(),
  })),
});

export type RepoStats = z.infer<typeof repoStatsSchema>;
