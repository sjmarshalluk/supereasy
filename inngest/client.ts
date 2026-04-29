import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "shmmm-designer",
  eventKey: process.env.INNGEST_EVENT_KEY,
});

/**
 * Strongly-typed event names emitted from API routes.
 */
export type Events = {
  "project/paid": {
    data: { projectId: string };
  };
};
