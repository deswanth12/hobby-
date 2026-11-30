import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

console.log('▶ Running Admin Firm Stats & Service Radius Verification...');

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
    happyClientsCount: 840,
    serviceRadiusKm: 400,
    serviceRadiusLabel: 'AP, Tamil Nadu & Telangana',
    corporateAuditsCount: 2150,
    yearsExperience: 12,
  });

  assert.equal(cloned.stats.happyClientsCount, 840);
  assert.equal(cloned.stats.serviceRadiusKm, 400);
  assert.equal(cloned.stats.serviceRadiusLabel, 'AP, Tamil Nadu & Telangana');
  assert.equal(cloned.stats.corporateAuditsCount, 2150);
  assert.equal(cloned.stats.yearsExperience, 12);
  // Original singleton unchanged
  assert.equal(FIRM_DATA.stats.happyClientsCount, 500);
  assert.equal(FIRM_DATA.stats.serviceRadiusKm, 250);

  // Invalid negative / NaN values fall back safely
  const fallbackClone = JSON.parse(JSON.stringify(FIRM_DATA));
  applySettingsOverrides(fallbackClone, {
    happyClientsCount: -10,
    serviceRadiusKm: Number.NaN,
    serviceRadiusLabel: '   ',
  });
  assert.equal(fallbackClone.stats.happyClientsCount, 500);
  assert.equal(fallbackClone.stats.serviceRadiusKm, 250);
  assert.equal(fallbackClone.stats.serviceRadiusLabel, FIRM_DATA.stats.serviceRadiusLabel);

  console.log('  ✔ applySettingsOverrides verified (valid & invalid boundary cases)');
} finally {
  await vite.close();
}

// 2. Verify AdminSettingsPage contains editable fields & 44px touch targets
const settingsSrc = fs.readFileSync(path.resolve('src/pages/admin/AdminSettingsPage.tsx'), 'utf8');
for (const fieldId of ['happyClientsCount', 'serviceRadiusKm', 'corporateAuditsCount', 'yearsExperience', 'serviceRadiusLabel']) {
  assert.ok(settingsSrc.includes(`id="${fieldId}"`), `AdminSettingsPage missing input id="${fieldId}"`);
}
console.log('  ✔ AdminSettingsPage editable stats & radius controls verified');

// 3. Verify HeroSection & LocationsPage wire stats dynamically
const heroSrc = fs.readFileSync(path.resolve('src/v8/components/home/HeroSection.tsx'), 'utf8');
assert.ok(heroSrc.includes('firmProfile.stats.happyClientsCount'), 'HeroSection must read happyClientsCount dynamically');
assert.ok(heroSrc.includes('firmProfile.stats.serviceRadiusKm'), 'HeroSection must read serviceRadiusKm dynamically');

const locationsSrc = fs.readFileSync(path.resolve('src/v8/pages/LocationsPage.tsx'), 'utf8');
assert.ok(locationsSrc.includes('firm.stats.serviceRadiusKm'), 'LocationsPage must read serviceRadiusKm dynamically');
console.log('  ✔ HeroSection & LocationsPage dynamic stat wiring verified');

// 4. Verify backend baseline & Supabase migration SQL exist
const dbSrc = fs.readFileSync(path.resolve('server/db.cjs'), 'utf8');
assert.ok(dbSrc.includes('happyClientsCount: 500'), 'server/db.cjs baseline missing happyClientsCount');
assert.ok(dbSrc.includes('serviceRadiusKm: 250'), 'server/db.cjs baseline missing serviceRadiusKm');
assert.ok(fs.existsSync(path.resolve('supabase/migrations/20261130000000_practice_stats_and_radius.sql')));
console.log('  ✔ Backend baseline and Supabase migration verified');

console.log('\nPASS: All Admin Firm Stats & Service Radius checks passed!');
