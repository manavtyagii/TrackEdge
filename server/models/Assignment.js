
import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, default: "" },
    dueDate: { type: String, default: "" },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },
    completed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Assignment", assignmentSchema);
