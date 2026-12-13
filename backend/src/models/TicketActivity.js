import mongoose from 'mongoose';

const ticketActivitySchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
      trim: true,
    },
    actorRole: {
      type: String,
      enum: ['user', 'admin', 'agent'],
      required: true,
    },
    actionType: {
      type: String,
      enum: [
        'CREATED',
        'ASSIGNED',
        'REASSIGNED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'COMMENT_ADDED',
        'INTERNAL_NOTE_ADDED',
        'INFO_REQUESTED',
        'RESOLVED',
        'REOPENED',
        'CLOSED',
        'ATTACHMENT_ADDED',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'ticket_activities',
  }
);

ticketActivitySchema.index({ ticketId: 1, createdAt: 1 });

const TicketActivity = mongoose.model('TicketActivity', ticketActivitySchema);
export default TicketActivity;
