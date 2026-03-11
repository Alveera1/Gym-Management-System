import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, membersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import { MarkAttendanceBody } from "@workspace/api-zod";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const { memberId, date } = req.query as { memberId?: string; date?: string };
    const conditions = [];
    if (memberId) conditions.push(eq(attendanceTable.memberId, parseInt(memberId)));
    if (date) conditions.push(eq(attendanceTable.date, date));

    const rows = await db
      .select({
        id: attendanceTable.id,
        memberId: attendanceTable.memberId,
        memberName: membersTable.name,
        date: attendanceTable.date,
        status: attendanceTable.status,
        createdAt: attendanceTable.createdAt,
      })
      .from(attendanceTable)
      .leftJoin(membersTable, eq(attendanceTable.memberId, membersTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(attendanceTable.date);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", authenticate, async (req, res) => {
  try {
    const body = MarkAttendanceBody.parse(req.body);

    const existing = await db
      .select()
      .from(attendanceTable)
      .where(and(eq(attendanceTable.memberId, body.memberId), eq(attendanceTable.date, body.date)));

    let record;
    if (existing.length > 0) {
      [record] = await db
        .update(attendanceTable)
        .set({ status: body.status })
        .where(eq(attendanceTable.id, existing[0].id))
        .returning();
    } else {
      [record] = await db.insert(attendanceTable).values({
        memberId: body.memberId,
        date: body.date,
        status: body.status,
      }).returning();
    }

    const [member] = await db.select({ name: membersTable.name }).from(membersTable).where(eq(membersTable.id, record.memberId));

    res.status(201).json({ ...record, memberName: member?.name ?? "Unknown" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(attendanceTable).where(eq(attendanceTable.id, id));
    res.json({ success: true, message: "Attendance record deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
