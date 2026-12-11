import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  dailyGoal: {
    type: Number,
    default: 3,
    min: 0.5,
    max: 24
  }
}, {
  timestamps: true
});

export default mongoose.model("User", userSchema);