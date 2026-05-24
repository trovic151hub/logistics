import { pgTable, boolean, timestamp, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const riderStatusTable = pgTable("rider_status", {
  userId: integer("user_id").primaryKey(),
  online: boolean("online").notNull().default(false),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRiderStatusSchema = createInsertSchema(riderStatusTable);
export type InsertRiderStatus = z.infer<typeof insertRiderStatusSchema>;
export type RiderStatus = typeof riderStatusTable.$inferSelect;
