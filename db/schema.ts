import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const seats = sqliteTable("seats", {
  id: text("id").primaryKey(),
  show: text("show").notNull(),
  owner: text("owner").notNull(),
  expires: integer("expires").notNull(),
  ticket: text("ticket"),
  details: text("details"),
});
