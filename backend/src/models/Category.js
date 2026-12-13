import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    defaultPriority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    slaHours: {
      type: Number,
      default: 24,
      min: 1,
    },
    recommendedSpecialization: {
      type: String,
      trim: true,
      default: 'IT Technician',
    },
    icon: {
      type: String,
      default: 'wrench',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'categories',
  }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
