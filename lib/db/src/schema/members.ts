import { pgTable, serial, text, integer, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { trainersTable } from "./trainers";

export const genderEnum = pgEnum("gender", ["male", "female", "other"]);
export const membershipPlanEnum = pgEnum("membership_plan", ["basic", "standard", "premium"]);
export const memberStatusEnum = pgEnum("member_status", ["active", "expired", "suspended"]);

export const membersTable = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  gender: genderEnum("gender").notNull(),
  phone: text("phone").notNull(),
  membershipPlan: membershipPlanEnum("membership_plan").notNull(),
  joinDate: date("join_date").notNull(),
  status: memberStatusEnum("status").notNull().default("active"),
  assignedTrainerId: integer("assigned_trainer_id").references(() => trainersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMemberSchema = createInsertSchema(membersTable).omit({ id: true, createdAt: true });
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof membersTable.$inferSelect;
