import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import LegacyMigration from "../models/LegacyMigration.js";
import Subject from "../models/Subject.js";
import Exam from "../models/Exam.js";
import Assignment from "../models/Assignment.js";
import StudySession from "../models/StudySession.js";
import requireAuth from "../middleware/auth.js";

const router = express.Router();

function makeToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    dailyGoal: user.dailyGoal
  };
}

// Only the first account can claim records created before authentication.
// If migration is interrupted, that same account can retry on next login.
async function claimLegacyRecords(userId) {
  const key = "legacy-records-owner";
  let marker;

  try {
    marker = await LegacyMigration.findOneAndUpdate(
      { key },
      {
        $setOnInsert: {
          key,
          userId,
          status: "pending"
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    marker = await LegacyMigration.findOne({ key });
  }

  if (!marker) return;

  // Existing marker without status is treated as completed for compatibility
  // with a marker created by an earlier version.
  if (marker.status === "completed" || !marker.status) return;

  // Never let a second account claim the first account's legacy records.
  if (marker.userId.toString() !== userId.toString()) return;

  const legacyFilter = {
    $or: [
      { userId: { $exists: false } },
      { userId: null }
    ]
  };

  await Promise.all([
    Subject.updateMany(legacyFilter, { $set: { userId } }),
    Exam.updateMany(legacyFilter, { $set: { userId } }),
    Assignment.updateMany(legacyFilter, { $set: { userId } }),
    StudySession.updateMany(legacyFilter, { $set: { userId } })
  ]);

  marker.status = "completed";
  marker.migratedAt = new Date();
  await marker.save();
}

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({
        message: "Name must be between 2 and 60 characters."
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
      return res.status(400).json({
        message: "Enter a valid email address."
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        message: "Password must be between 8 and 128 characters."
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists. Please log in."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      passwordHash
    });

    await claimLegacyRecords(user._id);

    return res.status(201).json({
      token: makeToken(user._id),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists. Please log in."
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Could not create account. Please try again."
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        message: "Incorrect email or password."
      });
    }

    await claimLegacyRecords(user._id);

    return res.json({
      token: makeToken(user._id),
      user: publicUser(user)
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Could not log in. Please try again."
    });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.patch("/me", requireAuth, async (req, res) => {
  try {
    const dailyGoal = Number(req.body.dailyGoal);

    if (!Number.isFinite(dailyGoal) || dailyGoal < 0.5 || dailyGoal > 24) {
      return res.status(400).json({
        message: "Daily goal must be between 0.5 and 24 hours."
      });
    }

    req.user.dailyGoal = dailyGoal;
    await req.user.save();

    res.json({ user: publicUser(req.user) });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;