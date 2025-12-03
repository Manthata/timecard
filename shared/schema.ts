import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"),
});

export const timeEntries = pgTable("time_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  startTime: timestamp("start_time", { withTimezone: true }),
  endTime: timestamp("end_time", { withTimezone: true }),
  breakStartTime: timestamp("break_start_time", { withTimezone: true }),
  breakEndTime: timestamp("break_end_time", { withTimezone: true }),
  notes: text("notes"),
});

// Helper to accept Date objects, ISO strings, or null
const dateOrString = z.preprocess(
  (val) => {
    if (val === null || val === undefined || val === '') return null;
    if (val instanceof Date) return val;
    if (typeof val === 'string') return new Date(val);
    return val;
  },
  z.date().nullable().optional()
);

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).omit({
  id: true,
}).extend({
  startTime: dateOrString,
  endTime: dateOrString,
  breakStartTime: dateOrString,
  breakEndTime: dateOrString,
});

export const updateTimeEntrySchema = insertTimeEntrySchema.partial().extend({
  id: z.string(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;
export type UpdateTimeEntry = z.infer<typeof updateTimeEntrySchema>;
