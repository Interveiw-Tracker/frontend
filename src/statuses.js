export const STATUS_COLOURS = {
  "Received Phone call": "#1d8fd1",
  "Reached out": "#4f6bd8",
  "In process": "#00a390",
  "Awaiting response": "#e09a00",
  Offer: "#16884a",
  Rejected: "#c8362f",
  Declined: "#c2610c",
  "No response": "#8453c4",
};

// The first contact, before any next step. Which one applies depends on the channel.
export const CONTACT_STATUSES = ["Received Phone call", "Reached out"];

export const statusForChannel = (channel) => CONTACT_STATUSES[channel === "Phone call" ? 0 : 1];

// Changing the channel changes a contact status to match; any later status is left alone.
export const followChannel = (status, channel) =>
  CONTACT_STATUSES.includes(status) ? statusForChannel(channel) : status;

export const ACTIVE_STATUSES = [...CONTACT_STATUSES, "In process", "Awaiting response"];

export const STATUSES = Object.keys(STATUS_COLOURS);
