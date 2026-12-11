import mongoose from "mongoose";

const legacyMigrationSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending"
  },
  migratedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("LegacyMigration", legacyMigrationSchema);