import express from "express";
import StudySession from "../models/StudySession.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const sessions = await StudySession.find({
      userId: req.user._id
    }).sort({ date: -1 });

    const formattedSessions = sessions.map((session) => ({
      ...session.toObject(),
      id: session._id.toString(),
      hours: session.duration
    }));

    res.json(formattedSessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const session = await StudySession.create({
      userId: req.user._id,
      subject: req.body.subject || "",
      duration: Number(req.body.duration ?? req.body.hours),
      topic: req.body.topic || "",
      date: req.body.date
    });

    res.status(201).json({
      ...session.toObject(),
      id: session._id.toString(),
      hours: session.duration
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!session) {
      return res.status(404).json({
        message: "Session not found"
      });
    }

    res.json({ message: "Session deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;