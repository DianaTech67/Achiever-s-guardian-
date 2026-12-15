CREATE TABLE study_rooms (id TEXT PRIMARY KEY NOT NULL, topic TEXT NOT NULL, subject TEXT NOT NULL, host_hash TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE room_members (token_hash TEXT PRIMARY KEY NOT NULL, room_id TEXT NOT NULL, nickname TEXT NOT NULL, joined_at INTEGER NOT NULL, last_seen INTEGER NOT NULL, kicked INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX members_room ON room_members(room_id);
--> statement-breakpoint
CREATE TABLE room_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, room_id TEXT NOT NULL, member_hash TEXT NOT NULL, nickname TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX messages_room ON room_messages(room_id,id);
--> statement-breakpoint
CREATE TABLE room_reports (id INTEGER PRIMARY KEY AUTOINCREMENT, room_id TEXT NOT NULL, message_id INTEGER NOT NULL, reporter_hash TEXT NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE entitlements (user_id TEXT NOT NULL, feature TEXT NOT NULL, period_end INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0, payer_hash TEXT NOT NULL, plan_id TEXT NOT NULL, subscription_id TEXT, last_transaction_id TEXT, PRIMARY KEY(user_id,feature));
--> statement-breakpoint
CREATE TABLE checkouts (tx_ref TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL, feature TEXT NOT NULL, payer_hash TEXT NOT NULL, plan_id TEXT NOT NULL, created_at INTEGER NOT NULL, transaction_id TEXT, verified_at INTEGER);
--> statement-breakpoint
CREATE TABLE rate_limits (bucket TEXT PRIMARY KEY NOT NULL, hits INTEGER NOT NULL, expires_at INTEGER NOT NULL);

--> statement-breakpoint
CREATE TABLE revoked_transactions (transaction_id TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL, reason TEXT NOT NULL);
