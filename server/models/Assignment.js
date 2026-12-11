import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  subject: {
    type: String,
    default: ""
  },
  dueDate: {
    type: String,
    default: ""
  },
 priority: {
  type: String,
  enum: ["low", "medium", "high"],
  default: "medium",
},
  completed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model("Assignment", assignmentSchema);