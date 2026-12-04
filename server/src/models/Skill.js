import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

skillSchema.index({ order: 1 });
skillSchema.index({ category: 1, name: 1 }, { unique: true });

const Skill = mongoose.model("Skill", skillSchema);
export default Skill;
