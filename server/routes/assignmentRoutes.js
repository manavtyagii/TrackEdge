import express from "express";
import Assignment from "../models/Assignment.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const assignment = await Assignment.create({
      userId: req.user._id,
      title: req.body.title,
      subject: req.body.subject || "",
      dueDate: req.body.dueDate || "",
      priority: req.body.priority || "Medium",
      completed: Boolean(req.body.completed)
    });

    res.status(201).json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = {};

    for (const field of ["title", "subject", "dueDate", "priority", "completed"]) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const assignment = await Assignment.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    res.json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    res.json({ message: "Assignment deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;