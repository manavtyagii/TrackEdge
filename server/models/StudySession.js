
import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema(
  {
    subject: { type: String, default: "" },
    duration: { type: Number, required: true, min: 1 },
    topic: { type: String, default: "" },
    date: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("StudySession", studySessionSchema);
