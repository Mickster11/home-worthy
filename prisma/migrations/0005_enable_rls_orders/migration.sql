-- Orders carry customer PII (name, email, phone) and affiliates carry payout
-- details in later phases. None of this is ever read through the anon-key
-- Supabase client — checkout and any future order lookup go through the
-- direct Prisma connection (lib/prisma.ts), which bypasses RLS entirely, the
-- same as the service-role key does for "settings" (migration 0002). So
-- these tables get RLS enabled with NO policies: unreadable and unwritable
-- by the anon key, by design, with no public read path at all.

ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_status_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_sequences" ENABLE ROW LEVEL SECURITY;
