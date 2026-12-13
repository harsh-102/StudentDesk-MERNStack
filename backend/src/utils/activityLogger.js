import TicketActivity from '../models/TicketActivity.js';

export const logTicketActivity = async ({
  ticketId,
  actor,
  actionType,
  description,
  metadata = {},
}) => {
  return TicketActivity.create({
    ticketId,
    actor: actor._id,
    actorName: actor.name,
    actorRole: actor.role,
    actionType,
    description,
    metadata,
  });
};
