import mongoose from 'mongoose';

const commentAttachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
  },
  { _id: true }
);

const commentSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorRole: {
      type: String,
      enum: ['user', 'admin', 'agent'],
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Comment message is required'],
      trim: true,
      maxlength: [3000, 'Comment cannot exceed 3000 characters'],
    },
    commentType: {
      type: String,
      enum: ['public', 'internal_note', 'info_request', 'resolution'],
      default: 'public',
    },
    attachments: {
      type: [commentAttachmentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'comments',
  }
);

commentSchema.index({ ticketId: 1, createdAt: 1 });

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
