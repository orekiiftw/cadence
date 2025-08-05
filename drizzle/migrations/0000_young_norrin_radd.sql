CREATE TABLE "downloads" (
	"id" serial PRIMARY KEY NOT NULL,
	"song_id" text NOT NULL,
	"song_name" text NOT NULL,
	"artist" text,
	"provider" text DEFAULT 'apple' NOT NULL,
	"quality" text DEFAULT 'high',
	"ip_address" text NOT NULL,
	"downloaded_at" timestamp DEFAULT now() NOT NULL
);
