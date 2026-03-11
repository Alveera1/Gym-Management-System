import { Router } from "express";
import { db } from "@workspace/db";
import { membersTable, trainersTable, attendanceTable } from "@workspace/db/schema";
import { eq, sql, and } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/stats", authenticate, async (_req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [membersCount] = await db.select({ count: sql<number>`count(*)::int` }).from(membersTable);
    const [trainersCount] = await db.select({ count: sql<number>`count(*)::int` }).from(trainersTable);
    const [activeMembersCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(membersTable)
      .where(eq(membersTable.status, "active"));
    const [expiredCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(membersTable)
      .where(eq(membersTable.status, "expired"));
    const [presentTodayCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(attendanceTable)
      .where(and(eq(attendanceTable.date, today), eq(attendanceTable.status, "present")));
    const [absentTodayCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(attendanceTable)
      .where(and(eq(attendanceTable.date, today), eq(attendanceTable.status, "absent")));

    res.json({
      totalMembers: membersCount.count,
      totalTrainers: trainersCount.count,
      presentToday: presentTodayCount.count,
      absentToday: absentTodayCount.count,
      activeMembers: activeMembersCount.count,
      expiredMemberships: expiredCount.count,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
