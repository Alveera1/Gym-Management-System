import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, trainersTable, membersTable, attendanceTable, workoutSchedulesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const existingAdmin = await db.select().from(usersTable).where(eq(usersTable.username, "admin"));
  if (existingAdmin.length > 0) {
    console.log("Database already seeded.");
    process.exit(0);
  }

  const adminHash = await bcrypt.hash("admin123", 10);
  await db.insert(usersTable).values({
    username: "admin",
    passwordHash: adminHash,
    role: "admin",
    name: "Admin User",
    trainerId: null,
  });
  console.log("Created admin user (username: admin, password: admin123)");

  const [trainer1] = await db.insert(trainersTable).values({
    name: "John Martinez",
    specialization: "Strength & Conditioning",
    phone: "+1-555-0101",
    experience: 8,
  }).returning();

  const [trainer2] = await db.insert(trainersTable).values({
    name: "Sarah Lee",
    specialization: "Yoga & Flexibility",
    phone: "+1-555-0102",
    experience: 5,
  }).returning();

  const [trainer3] = await db.insert(trainersTable).values({
    name: "Mike Thompson",
    specialization: "Cardio & HIIT",
    phone: "+1-555-0103",
    experience: 6,
  }).returning();

  console.log("Created 3 trainers");

  const trainerHash = await bcrypt.hash("trainer123", 10);
  await db.insert(usersTable).values({
    username: "jmartinez",
    passwordHash: trainerHash,
    role: "trainer",
    name: "John Martinez",
    trainerId: trainer1.id,
  });
  await db.insert(usersTable).values({
    username: "slee",
    passwordHash: trainerHash,
    role: "trainer",
    name: "Sarah Lee",
    trainerId: trainer2.id,
  });
  console.log("Created trainer logins (password: trainer123)");

  const today = new Date().toISOString().split("T")[0];
  const members = [
    { name: "Alice Johnson", age: 28, gender: "female" as const, phone: "+1-555-1001", membershipPlan: "premium" as const, joinDate: "2024-01-15", status: "active" as const, assignedTrainerId: trainer1.id },
    { name: "Bob Wilson", age: 35, gender: "male" as const, phone: "+1-555-1002", membershipPlan: "standard" as const, joinDate: "2024-02-20", status: "active" as const, assignedTrainerId: trainer2.id },
    { name: "Carol Davis", age: 24, gender: "female" as const, phone: "+1-555-1003", membershipPlan: "basic" as const, joinDate: "2024-03-10", status: "active" as const, assignedTrainerId: trainer1.id },
    { name: "David Brown", age: 42, gender: "male" as const, phone: "+1-555-1004", membershipPlan: "premium" as const, joinDate: "2023-11-05", status: "expired" as const, assignedTrainerId: null },
    { name: "Emma Garcia", age: 31, gender: "female" as const, phone: "+1-555-1005", membershipPlan: "standard" as const, joinDate: "2024-04-01", status: "active" as const, assignedTrainerId: trainer3.id },
    { name: "Frank Miller", age: 27, gender: "male" as const, phone: "+1-555-1006", membershipPlan: "basic" as const, joinDate: "2024-05-12", status: "active" as const, assignedTrainerId: trainer2.id },
    { name: "Grace Taylor", age: 33, gender: "female" as const, phone: "+1-555-1007", membershipPlan: "premium" as const, joinDate: "2024-01-20", status: "active" as const, assignedTrainerId: trainer3.id },
    { name: "Henry Anderson", age: 45, gender: "male" as const, phone: "+1-555-1008", membershipPlan: "standard" as const, joinDate: "2023-12-01", status: "suspended" as const, assignedTrainerId: null },
  ];

  const insertedMembers = await db.insert(membersTable).values(members).returning();
  console.log(`Created ${insertedMembers.length} members`);

  const attendanceData = insertedMembers.slice(0, 6).map((m, i) => ({
    memberId: m.id,
    date: today,
    status: i < 4 ? "present" as const : "absent" as const,
  }));
  await db.insert(attendanceTable).values(attendanceData);
  console.log("Marked today's attendance");

  const workouts = [
    { memberId: insertedMembers[0].id, trainerId: trainer1.id, exerciseName: "Bench Press", sets: 4, reps: 10, scheduleDate: today },
    { memberId: insertedMembers[0].id, trainerId: trainer1.id, exerciseName: "Deadlift", sets: 3, reps: 8, scheduleDate: today },
    { memberId: insertedMembers[1].id, trainerId: trainer2.id, exerciseName: "Sun Salutation", sets: 3, reps: 5, scheduleDate: today },
    { memberId: insertedMembers[2].id, trainerId: trainer1.id, exerciseName: "Squat", sets: 5, reps: 12, scheduleDate: today },
    { memberId: insertedMembers[4].id, trainerId: trainer3.id, exerciseName: "Burpees", sets: 4, reps: 15, scheduleDate: today },
  ];
  await db.insert(workoutSchedulesTable).values(workouts);
  console.log("Created workout schedules");

  console.log("\nSeed complete!");
  console.log("Admin login: admin / admin123");
  console.log("Trainer logins: jmartinez / trainer123, slee / trainer123");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
