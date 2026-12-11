import express from "express";
import Subject from "../models/Subject.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const subjects = await Subject.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const subject = await Subject.create({
      userId: req.user._id,
      id: req.body.id,
      name: req.body.name,
      chapters: req.body.chapters || []
    });

    res.status(201).json({
      success: true,
      subject
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = {};

    if (typeof req.body.name === "string") {
      updates.name = req.body.name;
    }

    if (Array.isArray(req.body.chapters)) {
      updates.chapters = req.body.chapters;
    }

    const subject = await Subject.findOneAndUpdate(
      {
        id: req.params.id,
        userId: req.user._id
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    res.json({ success: true, subject });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({
      id: req.params.id,
      userId: req.user._id
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    res.json({
      success: true,
      message: "Subject deleted"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

export default router;