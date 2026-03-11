import { Router } from "express";
import { db } from "@workspace/db";
import { trainersTable, membersTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import { CreateTrainerBody, UpdateTrainerBody } from "@workspace/api-zod";

const router = Router();

router.get("/", authenticate, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: trainersTable.id,
        name: trainersTable.name,
        specialization: trainersTable.specialization,
        phone: trainersTable.phone,
        experience: trainersTable.experience,
        assignedMembersCount: sql<number>`count(${membersTable.id})::int`,
        createdAt: trainersTable.createdAt,
      })
      .from(trainersTable)
      .leftJoin(membersTable, eq(membersTable.assignedTrainerId, trainersTable.id))
      .groupBy(trainersTable.id);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", authenticate, async (req, res) => {
  try {
    const body = CreateTrainerBody.parse(req.body);
    const [trainer] = await db.insert(trainersTable).values(body).returning();
    res.status(201).json({ ...trainer, assignedMembersCount: 0 });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
      .select({
        id: trainersTable.id,
        name: trainersTable.name,
        specialization: trainersTable.specialization,
        phone: trainersTable.phone,
        experience: trainersTable.experience,
        assignedMembersCount: sql<number>`count(${membersTable.id})::int`,
        createdAt: trainersTable.createdAt,
      })
      .from(trainersTable)
      .leftJoin(membersTable, eq(membersTable.assignedTrainerId, trainersTable.id))
      .where(eq(trainersTable.id, id))
      .groupBy(trainersTable.id);

    if (!row) {
      res.status(404).json({ error: "Trainer not found" });
      return;
    }
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateTrainerBody.parse(req.body);
    const [updated] = await db.update(trainersTable).set(body).where(eq(trainersTable.id, id)).returning();
    if (!updated) {
      res.status(404).json({ error: "Trainer not found" });
      return;
    }
    const [{ assignedMembersCount }] = await db
      .select({ assignedMembersCount: sql<number>`count(*)::int` })
      .from(membersTable)
      .where(eq(membersTable.assignedTrainerId, id));
    res.json({ ...updated, assignedMembersCount });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(trainersTable).where(eq(trainersTable.id, id));
    res.json({ success: true, message: "Trainer deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
