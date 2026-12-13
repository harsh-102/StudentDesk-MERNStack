import Counter from '../models/Counter.js';

export const generateTicketNumber = async () => {
  const counter = await Counter.findByIdAndUpdate(
    'ticketNumber',
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  // Start cleanly above 1024 if freshly initialized
  if (counter.seq < 1025) {
    const updated = await Counter.findByIdAndUpdate(
      'ticketNumber',
      { $set: { seq: 1025 } },
      { new: true }
    );
    return `HD${updated.seq}`;
  }
  return `HD${counter.seq}`;
};
