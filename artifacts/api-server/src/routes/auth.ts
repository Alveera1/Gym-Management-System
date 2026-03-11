import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { LoginBody } from "@workspace/api-zod";
import { authenticate, signToken, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const body = LoginBody.parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.username, body.username));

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

export default router;
