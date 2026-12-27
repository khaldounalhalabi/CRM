import { CLOSED } from "./acquisitionStatuses.ts";
export const statuses = [
  "discovered",
  "qualified",
  "approved",
  "awaiting_reply",
  "interested",
  "meeting",
  "proposal",
  "negotiation",
  "on_hold",
  ...CLOSED,
];
