import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const downloads = pgTable('downloads', {
  id: serial('id').primaryKey(), 
  songId: text('song_id').notNull(), 
  songName: text('song_name').notNull(),  
  artist: text('artist'),  
  provider: text('provider').default('apple').notNull(),
  quality: text('quality').default('high'), 
  ipAddress: text('ip_address').notNull(),
  downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
});