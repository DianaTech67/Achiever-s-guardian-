-- Existing rooms retain their original discussion mode and expiry.
ALTER TABLE study_rooms ADD COLUMN mode TEXT NOT NULL DEFAULT 'discussion' CHECK (mode IN ('discussion','silent'));
--> statement-breakpoint
ALTER TABLE study_rooms ADD COLUMN duration_minutes INTEGER CHECK (duration_minutes BETWEEN 1 AND 120);
