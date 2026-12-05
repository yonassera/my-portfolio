import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, default: 'Web App' },
    status: {
      type: String,
      enum: ['Completed', 'In Progress', 'Planned'],
      default: 'In Progress',
    },
    coverImageUrl: { type: String, default: '' },
    images: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    githubUrl: { type: String, default: '' },
    demoUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ order: 1 });

const Project = mongoose.model('Project', projectSchema);
export default Project;
