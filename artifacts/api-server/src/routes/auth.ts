import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { LoginBody } from "@workspace/api-zod";
import { authenticate, signToken, AuthRequest } from "../middleware/auth.js";
import { z } from "zod";

const router = Router();

const SignupBody = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(6),
  role: z.enum(["admin", "trainer"]).default("admin"),
});

router.post("/signup", async (req, res) => {
  try {
    const body = SignupBody.parse(req.body);

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (existing.length > 0) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const username = body.email.split("@")[0] + "_" + Date.now();

    const [newUser] = await db.insert(usersTable).values({
      username,
      email: body.email,
      passwordHash,
      role: body.role,
      name: body.name,
      trainerId: null,
    }).returning();

    const tokenPayload = {
      id: newUser.id,
      username: newUser.username,
      role: newUser.role,
      name: newUser.name,
      trainerId: newUser.trainerId,
    };

    const token = signToken(tokenPayload);
    res.status(201).json({ token, user: tokenPayload });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      res.status(400).json({ error: "Invalid data. Please check all fields." });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const body = LoginBody.parse(req.body);
    const identifier = body.username;
    const isEmail = identifier.includes("@");

    const [user] = await db.select().from(usersTable).where(
      isEmail
        ? eq(usersTable.email, identifier)
        : eq(usersTable.username, identifier)
    );

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      trainerId: user.trainerId,
    };

    const token = signToken(tokenPayload);
    res.json({ token, user: tokenPayload });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/me", authenticate, (req: AuthRequest, res) => {
  res.json(req.user);
});

// ✅ Admin creates login account for a trainer
const CreateTrainerAccountBody = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  trainerId: z.number(),
  name: z.string(),
});

router.post("/create-trainer-account", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Admin access required" });
      return;
    }

    const body = CreateTrainerAccountBody.parse(req.body);

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (existing.length > 0) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const username = body.email.split("@")[0] + "_" + Date.now();

    await db.insert(usersTable).values({
      username,
      email: body.email,
      passwordHash,
      role: "trainer",
      name: body.name,
      trainerId: body.trainerId, // ✅ linked to trainer record
    }).returning();

    res.status(201).json({ success: true, message: `Login account created for ${body.name}` });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      res.status(400).json({ error: "Invalid data." });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

export default router;