import express from "express";
import Exam from "../models/Exam.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const exams = await Exam.find({
      userId: req.user._id
    }).sort({ date: 1 });

    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const exam = await Exam.create({
      userId: req.user._id,
      title: req.body.title,
      subject: req.body.subject || "",
      date: req.body.date || "",
      time: req.body.time || "",
      location: req.body.location || "",
      syllabus: req.body.syllabus || "",
      status: req.body.status || "Upcoming"
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = {};

    for (const field of ["title", "subject", "date", "time", "location", "syllabus", "status"]) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const exam = await Exam.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json(exam);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const exam = await Exam.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json({ message: "Exam deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;