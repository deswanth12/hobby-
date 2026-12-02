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
 * Extracts and formats a displayable WhatsApp phone number from a wa.me or api.whatsapp.com link.
 */
export function extractWhatsappNumberFromLink(link?: string): string | null {
  if (!link || typeof link !== 'string') return null;
  try {
    const url = new URL(link.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase();
    let digits = '';
    if (host === 'wa.me' || host.endsWith('.wa.me')) {
      digits = url.pathname.replace(/[^0-9]/g, '');
    } else if (host === 'whatsapp.com' || host.endsWith('.whatsapp.com')) {
      digits = (url.searchParams.get('phone') || '').replace(/[^0-9]/g, '');
    }
    if (digits.length >= 10 && digits.length <= 15) {
      if (digits.length === 12 && digits.startsWith('91')) {
        return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
      }
      if (digits.length === 10) {
        return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
      }
      return `+${digits}`;
    }
  } catch {
    return null;
  }
  return null;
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
    if (!overrides.whatsappNumber) {
      const derived = extractWhatsappNumberFromLink(overrides.whatsappLink);
      if (derived) {
        base.contact.whatsappNumber = derived;
      }
    }
  }
  if (overrides.whatsappNumber) {
    base.contact.whatsappNumber = overrides.whatsappNumber;
  }

  base.stats = {
    yearsExperience: sanitizeNonNegativeInt(overrides.yearsExperience, base.stats.yearsExperience),
    corporateAuditsCount: sanitizeNonNegativeInt(overrides.corporateAuditsCount, base.stats.corporateAuditsCount),
    icmaiRank: sanitizeNonNegativeInt(overrides.icmaiRank, base.stats.icmaiRank),
    happyClientsCount: sanitizeNonNegativeInt(overrides.happyClientsCount, base.stats.happyClientsCount),
    industriesCount: sanitizeNonNegativeInt(overrides.industriesCount, base.stats.industriesCount),
    practiceCoverageLabel:
      typeof overrides.practiceCoverageLabel === 'string' && overrides.practiceCoverageLabel.trim()
        ? overrides.practiceCoverageLabel.trim()
        : base.stats.practiceCoverageLabel,
  };
}
