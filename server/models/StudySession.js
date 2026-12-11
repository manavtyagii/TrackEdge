
import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    subject: {
      type: String,
      default: "",
      trim: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    topic: {
      type: String,
      default: "",
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const StudySession = mongoose.model("StudySession", studySessionSchema);

export default StudySession;
