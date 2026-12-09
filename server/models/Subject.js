import mongoose from "mongoose";

const chapterSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  done: { type: Boolean, default: false }
});

const subjectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    chapters: [chapterSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Subject", subjectSchema);