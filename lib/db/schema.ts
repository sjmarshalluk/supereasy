import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";

export const projectStatus = pgEnum("project_status", [
  "pending_payment",
  "paid",
  "generating",
  "ready",
  "picked",
  "failed",
  "refunded",
]);

export const assetCategory = pgEnum("asset_category", ["logo", "image"]);

export const pipelineEventStatus = pgEnum("pipeline_event_status", [
  "started",
  "completed",
  "failed",
]);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    token: text("token").notNull().unique(),
    email: text("email").notNull(),
    businessName: text("business_name").notNull(),
    location: text("location").notNull(),
    businessType: text("business_type"),
    websiteUrl: text("website_url"),
    tone: text("tone"),
    notes: text("notes"),
    sections: text("sections").array().notNull(),
    styleKits: text("style_kits").array().notNull(),
    status: projectStatus("status").notNull().default("pending_payment"),
    stripeSessionId: text("stripe_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    failureReason: text("failure_reason"),
    pickedConceptId: uuid("picked_concept_id"),
    pickedNotes: text("picked_notes"),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    readyAt: timestamp("ready_at", { withTimezone: true }),
    pickedAt: timestamp("picked_at", { withTimezone: true }),
  },
  (t) => ({
    statusIdx: index("projects_status_idx").on(t.status),
    emailIdx: index("projects_email_idx").on(t.email),
    createdAtIdx: index("projects_created_at_idx").on(t.createdAt),
  }),
);

export const assets = pgTable(
  "assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    r2Key: text("r2_key").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    orientation: text("orientation"),
    category: assetCategory("category").notNull().default("image"),
    caption: jsonb("caption"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    projectIdx: index("assets_project_idx").on(t.projectId),
  }),
);

export const concepts = pgTable(
  "concepts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    ordinal: integer("ordinal").notNull(),
    kitId: text("kit_id").notNull(),
    conceptName: text("concept_name").notNull(),
    designIntent: text("design_intent"),
    htmlR2Key: text("html_r2_key").notNull(),
    cssR2Key: text("css_r2_key").notNull(),
    bundleZipR2Key: text("bundle_zip_r2_key"),
    validationWarnings: jsonb("validation_warnings"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    projectIdx: index("concepts_project_idx").on(t.projectId),
  }),
);

export const pipelineEvents = pgTable(
  "pipeline_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    step: text("step").notNull(),
    status: pipelineEventStatus("status").notNull(),
    detail: text("detail"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    projectIdx: index("pipeline_events_project_idx").on(t.projectId),
  }),
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;
export type Concept = typeof concepts.$inferSelect;
export type NewConcept = typeof concepts.$inferInsert;
export type PipelineEvent = typeof pipelineEvents.$inferSelect;
export type NewPipelineEvent = typeof pipelineEvents.$inferInsert;
