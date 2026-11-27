import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';

const RLS_SQL_PATH = path.join(__dirname, 'migrations/0002_enable_rls/migration.sql');

const CATALOG_TABLES = [
  'brands',
  'collections',
  'products',
  'product_variants',
  'product_images',
  'product_collections',
];

describe('0002_enable_rls migration', () => {
  const sql = readFileSync(RLS_SQL_PATH, 'utf8');

  it('enables row level security on every catalog table and settings', () => {
    for (const table of [...CATALOG_TABLES, 'settings']) {
      expect(sql).toMatch(new RegExp(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY`));
    }
  });

  it('adds a public read-only policy for every catalog table', () => {
    for (const table of CATALOG_TABLES) {
      expect(sql).toMatch(new RegExp(`CREATE POLICY[^;]*ON "${table}"[^;]*FOR SELECT`));
    }
  });

  it('adds no write policy for anonymous users on any catalog table', () => {
    for (const table of CATALOG_TABLES) {
      expect(sql).not.toMatch(new RegExp(`CREATE POLICY[^;]*ON "${table}"[^;]*FOR (INSERT|UPDATE|DELETE)`));
    }
  });

  it('adds no public policy at all for settings, so only the service role can read it', () => {
    expect(sql).not.toMatch(/CREATE POLICY[^;]*ON "settings"/);
  });
});
