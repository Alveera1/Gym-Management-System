import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, membersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import { MarkAttendanceBody } from "@workspace/api-zod";

const router = Router();

// GET
router.get("/", authenticate, async (req, res) => {
  try {
    const { date } = req.query as { date?: string };

    const rows = await db
      .select({
        id: attendanceTable.id,
        memberId: attendanceTable.memberId,
        memberName: membersTable.name,
        date: attendanceTable.date,
        status: attendanceTable.status,
      })
      .from(attendanceTable)
      .leftJoin(membersTable, eq(attendanceTable.memberId, membersTable.id))
      .where(date ? eq(attendanceTable.date, date) : undefined);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST
router.post("/", async (req, res) => {
  try {
    const { memberId, date, status } = req.body;

    console.log("RECEIVED:", req.body);

    if (!memberId || !date || !status) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const existing = await db
      .select()
      .from(attendanceTable)
      .where(
        and(
          eq(attendanceTable.memberId, memberId),
          eq(attendanceTable.date, date)
        )
      );

    let record;

    if (existing.length > 0) {
      [record] = await db
        .update(attendanceTable)
        .set({ status })
        .where(eq(attendanceTable.id, existing[0].id))
        .returning();
    } else {
      [record] = await db
        .insert(attendanceTable)
        .values({
          memberId,
          date,
          status,
        })
        .returning();
    }

    res.json(record);
  } catch (err: any) {
    console.error("ACTUAL ERROR:", err);
    res.status(500).json({
      error: err.message || "Server error",
    });
  }
});
// DELETE
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(attendanceTable).where(eq(attendanceTable.id, id));
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;