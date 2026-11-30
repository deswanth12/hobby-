import { FirmProfile } from '../data/firmData';
import { SettingsOverrides } from '../types/admin';
import { isSafeUrl } from './markdown';

function sanitizeNonNegativeInt(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
    return Math.round(val);
  }
  return fallback;
}

/**
 * Applies persisted admin settings overrides onto a cloned FirmProfile object.
 * Used identically across React context and synchronous SSR/adapter getters.
 */
export function applySettingsOverrides(base: FirmProfile, overrides: SettingsOverrides): void {
  if (overrides.primaryPhone) {
    base.contact.primaryPhone = overrides.primaryPhone;
    base.contact.primaryPhoneClean = overrides.primaryPhone.replace(/[^0-9]/g, '');
  }
  if (overrides.secondaryPhone) {
    base.contact.secondaryPhone = overrides.secondaryPhone;
    base.contact.secondaryPhoneClean = overrides.secondaryPhone.replace(/[^0-9]/g, '');
  }
  if (overrides.email) {
    base.contact.email = overrides.email;
  }
  if (overrides.primaryLocation) {
    base.contact.primaryLocation = overrides.primaryLocation;
  }
  if (overrides.googleMapsUrl && isSafeUrl(overrides.googleMapsUrl)) {
    base.contact.googleMapsUrl = overrides.googleMapsUrl;
  }
  if (overrides.whatsappLink && isSafeUrl(overrides.whatsappLink)) {
    base.contact.whatsappLink = overrides.whatsappLink;
  }

  base.stats = {
    yearsExperience: sanitizeNonNegativeInt(overrides.yearsExperience, base.stats.yearsExperience),
    corporateAuditsCount: sanitizeNonNegativeInt(overrides.corporateAuditsCount, base.stats.corporateAuditsCount),
    icmaiRank: sanitizeNonNegativeInt(overrides.icmaiRank, base.stats.icmaiRank),
    happyClientsCount: sanitizeNonNegativeInt(overrides.happyClientsCount, base.stats.happyClientsCount),
    serviceRadiusKm: sanitizeNonNegativeInt(overrides.serviceRadiusKm, base.stats.serviceRadiusKm),
    serviceRadiusLabel:
      typeof overrides.serviceRadiusLabel === 'string' && overrides.serviceRadiusLabel.trim()
        ? overrides.serviceRadiusLabel.trim()
        : base.stats.serviceRadiusLabel,
  };
}
