-- Supabase exposes every table in `public` through its REST API, and the
-- anon key used by lib/supabase/client.ts and lib/supabase/server.ts ships
-- to the browser. Without Row Level Security, that key could read and write
-- every row in every table below. This migration turns RLS on everywhere
-- and adds public SELECT-only policies for the storefront catalog.
--
-- "settings" intentionally gets RLS with NO policy: it holds internal
-- business configuration, so with no policy it is unreadable and
-- unwritable by the anon key. Only the service-role key (introduced with
-- admin auth, Phase 6) bypasses RLS and can read or write it.
--
-- No INSERT/UPDATE/DELETE policy is added for any table: all writes in
-- this app happen server-side (Section 15.3 of the spec), through a
-- service-role client that bypasses RLS, never through the anon key.

ALTER TABLE "brands" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "collections" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_variants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_images" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_collections" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "settings" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_brands" ON "brands"
  FOR SELECT USING (true);

CREATE POLICY "public_read_collections" ON "collections"
  FOR SELECT USING (true);

CREATE POLICY "public_read_active_products" ON "products"
  FOR SELECT USING (status = 'ACTIVE' AND deleted_at IS NULL);

CREATE POLICY "public_read_product_variants" ON "product_variants"
  FOR SELECT USING (true);

CREATE POLICY "public_read_product_images" ON "product_images"
  FOR SELECT USING (true);

CREATE POLICY "public_read_product_collections" ON "product_collections"
  FOR SELECT USING (true);
