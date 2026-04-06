import { Router } from "express";
import { db } from "@workspace/db";
import { membersTable, trainersTable } from "@workspace/db/schema";
import { eq, ilike, and } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import { CreateMemberBody, UpdateMemberBody } from "@workspace/api-zod";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const { search, plan, trainerId } = req.query as {
      search?: string;
      plan?: string;
      trainerId?: string;
    };

    const conditions = [];
    if (search) conditions.push(ilike(membersTable.name, `%${search}%`));
    if (plan) conditions.push(eq(membersTable.membershipPlan, plan as "basic" | "standard" | "premium"));
    if (trainerId) conditions.push(eq(membersTable.assignedTrainerId, parseInt(trainerId)));

    const rows = await db
      .select({
        id: membersTable.id,
        name: membersTable.name,
        age: membersTable.age,
        gender: membersTable.gender,
        phone: membersTable.phone,
        membershipPlan: membersTable.membershipPlan,
        joinDate: membersTable.joinDate,
        status: membersTable.status,
        assignedTrainerId: membersTable.assignedTrainerId,
        assignedTrainerName: trainersTable.name,
        createdAt: membersTable.createdAt,
      })
      .from(membersTable)
      .leftJoin(trainersTable, eq(membersTable.assignedTrainerId, trainersTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", authenticate, async (req, res) => {
  try {
    const body = CreateMemberBody.parse({
      ...req.body,
      joinDate: new Date(req.body.joinDate),
    });

    const [member] = await db.insert(membersTable).values({
      name: body.name,
      age: body.age,
      gender: body.gender,
      phone: body.phone,
      membershipPlan: body.membershipPlan,
      joinDate: body.joinDate,
      status: body.status,
      assignedTrainerId: body.assignedTrainerId ?? null,
    }).returning();

    const trainerName = member.assignedTrainerId
      ? (await db.select({ name: trainersTable.name }).from(trainersTable).where(eq(trainersTable.id, member.assignedTrainerId)))[0]?.name
      : null;

    res.status(201).json({ ...member, assignedTrainerName: trainerName ?? null });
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
        id: membersTable.id,
        name: membersTable.name,
        age: membersTable.age,
        gender: membersTable.gender,
        phone: membersTable.phone,
        membershipPlan: membersTable.membershipPlan,
        joinDate: membersTable.joinDate,
        status: membersTable.status,
        assignedTrainerId: membersTable.assignedTrainerId,
        assignedTrainerName: trainersTable.name,
        createdAt: membersTable.createdAt,
      })
      .from(membersTable)
      .leftJoin(trainersTable, eq(membersTable.assignedTrainerId, trainersTable.id))
      .where(eq(membersTable.id, id));

    if (!row) {
      res.status(404).json({ error: "Member not found" });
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

    const body = UpdateMemberBody.parse({
      ...req.body,
      joinDate: new Date(req.body.joinDate),
    });

    const [updated] = await db.update(membersTable).set({
      name: body.name,
      age: body.age,
      gender: body.gender,
      phone: body.phone,
      membershipPlan: body.membershipPlan,
      joinDate: body.joinDate,
      status: body.status,
      assignedTrainerId: body.assignedTrainerId ?? null,
    }).where(eq(membersTable.id, id)).returning();

    if (!updated) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    const trainerName = updated.assignedTrainerId
      ? (await db.select({ name: trainersTable.name }).from(trainersTable).where(eq(trainersTable.id, updated.assignedTrainerId)))[0]?.name
      : null;

    res.json({ ...updated, assignedTrainerName: trainerName ?? null });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(membersTable).where(eq(membersTable.id, id));
    res.json({ success: true, message: "Member deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;