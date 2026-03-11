import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import dashboardRouter from "./dashboard.js";
import membersRouter from "./members.js";
import trainersRouter from "./trainers.js";
import attendanceRouter from "./attendance.js";
import workoutsRouter from "./workouts.js";

const router = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/dashboard", dashboardRouter);
router.use("/members", membersRouter);
router.use("/trainers", trainersRouter);
router.use("/attendance", attendanceRouter);
router.use("/workouts", workoutsRouter);

export default router;
