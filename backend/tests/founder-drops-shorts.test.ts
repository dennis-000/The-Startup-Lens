import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");

const shorts = [
  ["gEZwm_VdVgs", "hardest-part-building-startup-as-student", 100],
  ["mdtSKhcEtJE", "ghana-mark-zuckerberg-ai-for-the-blind", 99],
  ["PYWEnHNkY1I", "hardest-part-building-startup-as-student", 98],
  ["wlKM25babKA", "hardest-part-building-startup-as-student", 97],
  ["CvSBurlB-OI", "ghana-mark-zuckerberg-ai-for-the-blind", 96],
  ["PuuVeiM601k", "build-hardware-in-ghana-emmanuel-boye-quartey", 95],
  ["WzA1z2TrRtA", "build-hardware-in-ghana-emmanuel-boye-quartey", 94],
] as const;

test("Shorts migration seeds seven trailers in Dennis-first order", async () => {
  const sql = await readFile(
    path.join(repoRoot, "backend/src/db/migrations/sql/init/012_founder_drops_shorts.sql"),
    "utf8",
  );

  for (const [videoId, storySlug, sortOrder] of shorts) {
    assert.match(sql, new RegExp(`youtube\\.com/shorts/${videoId}`));
    assert.match(sql, new RegExp(`i\\.ytimg\\.com/vi/${videoId}/hqdefault\\.jpg`));
    assert.match(sql, new RegExp(`'${storySlug}', '', ${sortOrder}`));
  }
  assert.match(sql, /ON CONFLICT \(slug\) DO UPDATE/);
  assert.match(sql, /sort_order integer NOT NULL DEFAULT 0/);
});

test("Shorts migration unpublishes replaced full-episode drops only", async () => {
  const sql = await readFile(
    path.join(repoRoot, "backend/src/db/migrations/sql/init/012_founder_drops_shorts.sql"),
    "utf8",
  );

  for (const slug of [
    "episode-hardest-part-building-startup-as-student",
    "episode-ghana-mark-zuckerberg-ai-for-the-blind",
    "episode-build-hardware-in-ghana-emmanuel-boye-quartey",
  ]) {
    assert.match(sql, new RegExp(slug));
  }
  assert.doesNotMatch(sql, /episode-built-a-bakery-in-college/);
});

test("WhatsApp Channel is removed from Community dropdown but kept on Community page", async () => {
  const [navbar, community] = await Promise.all([
    readFile(path.join(repoRoot, "frontend/src/components/layout/Navbar.tsx"), "utf8"),
    readFile(path.join(repoRoot, "frontend/src/app/(marketing)/community/page.tsx"), "utf8"),
  ]);

  assert.doesNotMatch(navbar, /WhatsApp Channel/);
  assert.match(community, /WhatsApp Channel/);
  assert.match(community, /Follow WhatsApp Channel/);
});
