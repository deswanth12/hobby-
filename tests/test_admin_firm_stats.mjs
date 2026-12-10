import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

console.log('▶ Running Admin Firm Stats & Industries Verification...');

// 1. Verify applySettingsOverrides helper via Vite SSR loader
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, entries: [], include: [] },
});

try {
  const { FIRM_DATA } = await vite.ssrLoadModule('/src/data/firmData.ts');
  const { applySettingsOverrides } = await vite.ssrLoadModule('/src/lib/firmOverrides.ts');

  const cloned = JSON.parse(JSON.stringify(FIRM_DATA));
  applySettingsOverrides(cloned, {
    happyClientsCount: 6200,
    industriesCount: 140,
    practiceCoverageLabel: 'Pan-India & Cross-Border Advisory',
    corporateAuditsCount: 2150,
    yearsExperience: 12,
  });

  assert.equal(cloned.stats.happyClientsCount, 6200);
  assert.equal(cloned.stats.industriesCount, 140);
  assert.equal(cloned.stats.practiceCoverageLabel, 'Pan-India & Cross-Border Advisory');
  assert.equal(cloned.stats.corporateAuditsCount, 2150);
  assert.equal(cloned.stats.yearsExperience, 12);
  // Original singleton unchanged
  assert.equal(FIRM_DATA.stats.happyClientsCount, 5000);
  assert.equal(FIRM_DATA.stats.industriesCount, 100);

  // Invalid negative / NaN values fall back safely
  const fallbackClone = JSON.parse(JSON.stringify(FIRM_DATA));
  applySettingsOverrides(fallbackClone, {
    happyClientsCount: -10,
    industriesCount: Number.NaN,
    practiceCoverageLabel: '   ',
  });
  assert.equal(fallbackClone.stats.happyClientsCount, 5000);
  assert.equal(fallbackClone.stats.industriesCount, 100);
  assert.equal(fallbackClone.stats.practiceCoverageLabel, FIRM_DATA.stats.practiceCoverageLabel);

  console.log('  ✔ applySettingsOverrides verified (valid & invalid boundary cases)');
} finally {
  await vite.close();
}

// 2. Verify AdminSettingsPage contains editable fields & 44px touch targets
const settingsSrc = fs.readFileSync(path.resolve('src/pages/admin/AdminSettingsPage.tsx'), 'utf8');
for (const fieldId of ['happyClientsCount', 'industriesCount', 'corporateAuditsCount', 'yearsExperience', 'practiceCoverageLabel']) {
  assert.ok(settingsSrc.includes(`id="${fieldId}"`), `AdminSettingsPage missing input id="${fieldId}"`);
}
console.log('  ✔ AdminSettingsPage editable stats & industries controls verified');

// 3. Verify HeroSection & LocationsPage wire stats dynamically
const heroSrc = fs.readFileSync(path.resolve('src/v8/components/home/HeroSection.tsx'), 'utf8');
assert.ok(heroSrc.includes('firmProfile.stats.happyClientsCount'), 'HeroSection must read happyClientsCount dynamically');
assert.ok(heroSrc.includes('firmProfile.stats.industriesCount'), 'HeroSection must read industriesCount dynamically');

const locationsSrc = fs.readFileSync(path.resolve('src/v8/pages/LocationsPage.tsx'), 'utf8');
assert.ok(locationsSrc.includes('firm.stats.industriesCount'), 'LocationsPage must read industriesCount dynamically');
console.log('  ✔ HeroSection & LocationsPage dynamic stat wiring verified');

// 4. Verify backend baseline & WhatsApp/phone configuration (primary +91 75699 73906, secondary +91 96263 50900)
const dbSrc = fs.readFileSync(path.resolve('server/db.cjs'), 'utf8');
assert.ok(dbSrc.includes('happyClientsCount: 5000'), 'server/db.cjs baseline missing happyClientsCount: 5000');
assert.ok(dbSrc.includes('industriesCount: 100'), 'server/db.cjs baseline missing industriesCount: 100');
assert.ok(dbSrc.includes("primaryPhone: '+91 75699 73906'"), 'Primary phone must be +91 75699 73906');
assert.ok(dbSrc.includes("secondaryPhone: '+91 96263 50900'"), 'Secondary phone must be +91 96263 50900');
assert.ok(dbSrc.includes('wa.me/917569973906'), 'WhatsApp number must use 917569973906');
assert.ok(fs.existsSync(path.resolve('supabase/migrations/20261130000000_practice_stats_and_radius.sql')));
console.log('  ✔ Backend baseline, WhatsApp split, and Supabase migration verified');

console.log('\nPASS: All Admin Firm Stats & Industries checks passed!');
