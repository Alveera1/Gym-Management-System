import { Router } from "express";
import { db } from "@workspace/db";
import { workoutSchedulesTable, membersTable, trainersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import { CreateWorkoutBody, UpdateWorkoutBody } from "@workspace/api-zod";

const router = Router();

const withJoins = () =>
  db
    .select({
      id: workoutSchedulesTable.id,
      memberId: workoutSchedulesTable.memberId,
      memberName: membersTable.name,
      trainerId: workoutSchedulesTable.trainerId,
      trainerName: trainersTable.name,
      exerciseName: workoutSchedulesTable.exerciseName,
      sets: workoutSchedulesTable.sets,
      reps: workoutSchedulesTable.reps,
      scheduleDate: workoutSchedulesTable.scheduleDate,
      createdAt: workoutSchedulesTable.createdAt,
    })
    .from(workoutSchedulesTable)
    .leftJoin(membersTable, eq(workoutSchedulesTable.memberId, membersTable.id))
    .leftJoin(trainersTable, eq(workoutSchedulesTable.trainerId, trainersTable.id));

router.get("/", authenticate, async (req, res) => {
  try {
    const { memberId, trainerId } = req.query as { memberId?: string; trainerId?: string };
    const conditions = [];
    if (memberId) conditions.push(eq(workoutSchedulesTable.memberId, parseInt(memberId)));
    if (trainerId) conditions.push(eq(workoutSchedulesTable.trainerId, parseInt(trainerId)));

    const rows = await withJoins().where(conditions.length > 0 ? and(...conditions) : undefined);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", authenticate, async (req, res) => {
  try {
    // ✅ Convert scheduleDate string to Date before parsing
    const body = CreateWorkoutBody.parse({
      ...req.body,
      scheduleDate: new Date(req.body.scheduleDate),
    });

    const [record] = await db.insert(workoutSchedulesTable).values({
      memberId: body.memberId,
      trainerId: body.trainerId ?? null,
      exerciseName: body.exerciseName,
      sets: body.sets,
      reps: body.reps,
      scheduleDate: body.scheduleDate,
    }).returning();

    const [row] = await withJoins().where(eq(workoutSchedulesTable.id, record.id));
    res.status(201).json(row);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.put("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    // ✅ Convert scheduleDate string to Date before parsing
    const body = UpdateWorkoutBody.parse({
      ...req.body,
      scheduleDate: new Date(req.body.scheduleDate),
    });

    await db.update(workoutSchedulesTable).set({
      memberId: body.memberId,
      trainerId: body.trainerId ?? null,
      exerciseName: body.exerciseName,
      sets: body.sets,
      reps: body.reps,
      scheduleDate: body.scheduleDate,
    }).where(eq(workoutSchedulesTable.id, id));

    const [row] = await withJoins().where(eq(workoutSchedulesTable.id, id));
    if (!row) {
      res.status(404).json({ error: "Workout not found" });
      return;
    }
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(workoutSchedulesTable).where(eq(workoutSchedulesTable.id, id));
    res.json({ success: true, message: "Workout deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;