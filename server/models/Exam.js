import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    default: ""
  },
  date: {
    type: String,
    default: ""
  },
  time: {
    type: String,
    default: ""
  },
  location: {
    type: String,
    default: ""
  },
  syllabus: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["Upcoming", "Completed"],
    default: "Upcoming"
  }
}, {
  timestamps: true
});

export default mongoose.model("Exam", examSchema);