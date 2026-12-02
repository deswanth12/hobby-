import { 
  EnquiryRecord, 
  EnquiryStatus, 
  AdminSession, 
  ContentOverrides, 
  SettingsOverrides,
  AdminPost,
  AdminService,
  AdminFaq
} from '../types/admin';
import { supabase, isSupabaseConfigured, DbEnquiry, DbContentService, DbContentFaq } from '../lib/supabase';
import { ADMIN_ROUTES } from '../config/adminConfig';
import { extractWhatsappNumberFromLink } from '../lib/firmOverrides';

const ENQUIRIES_KEY = 'ka_admin_enquiries_v1';
const CONTENT_KEY = 'ka_admin_content_v1';
const SETTINGS_KEY = 'ka_admin_settings_v1';
const SESSION_KEY = 'ka_admin_session_v1';

// Custom event name for instant reactive updates across public components
export const FIRM_DATA_UPDATE_EVENT = 'ka_firm_data_updated';

type StoredContentOverrides = ContentOverrides & {
  deletedPosts?: string[];
};

function normalizeSlugList(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const clean = typeof item === 'string' ? item.toLowerCase().trim() : '';
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

function normalizeReadingTime(raw: unknown, content = ''): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1) {
    return Math.round(raw);
  }
  if (typeof raw === 'string' && !/^\s*-/.test(raw)) {
    const match = raw.match(/\d+/);
    if (match) {
      const parsed = parseInt(match[0], 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        return parsed;
      }
    }
  }
  const trimmed = (content || '').trim();
  if (!trimmed) return 5;
  return Math.max(1, Math.ceil(trimmed.split(/\s+/).length / 200));
}

function syncWhatsappOverrides(settings: SettingsOverrides, existing: SettingsOverrides = {}): SettingsOverrides {
  const merged: SettingsOverrides = { ...existing, ...settings };
  if (settings.whatsappLink && !settings.whatsappNumber) {
    const derived = extractWhatsappNumberFromLink(settings.whatsappLink);
    if (derived) {
      merged.whatsappNumber = derived;
    }
  }
  return merged;
}

// ---------------------------------------------------------------------------
// 1. Unified Shared Storage Service (Server API + Supabase + Local Cache)
// ---------------------------------------------------------------------------

export const adminStorage = {
  isCloudConnected(): boolean {
    return isSupabaseConfigured();
  },

  getEnquiries(): EnquiryRecord[] {
    try {
      const data = localStorage.getItem(ENQUIRIES_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Failed to load enquiries from persistent storage:', e);
      return [];
    }
  },

  // Remote fetch from Shared Server API (or Supabase)
  async fetchEnquiriesRemote(): Promise<{ success: boolean; data: EnquiryRecord[]; error?: string }> {
    const session = this.getSession();

    // 1. Try Shared Server API
    let serverRecords: EnquiryRecord[] | null = null;
    try {
      const res = await fetch('/api/admin/enquiries', {
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      if (res.ok) {
        const body = await res.json();
        if (body.allEnquiries || body.enquiries) {
          serverRecords = body.allEnquiries || body.enquiries;
        }
      }
    } catch {
      // Fall through to Supabase or cache
    }

    // 2. Try Supabase if configured (especially if server returned empty array on cold container start)
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          const supabaseRecords: EnquiryRecord[] = data.map((d: DbEnquiry) => ({
            id: d.id,
            fullName: d.full_name,
            entityType: d.entity_type || '',
            organization: d.organization || '',
            phone: d.phone,
            email: d.email || '',
            serviceCategory: d.service_category,
            city: d.city,
            urgency: d.urgency,
            message: d.message,
            createdAt: d.created_at,
            status: d.status,
            followUpNotes: d.follow_up_notes || '',
            updatedAt: d.updated_at,
          }));

          const localRecords = this.getEnquiries();
          const supabaseIds = new Set(supabaseRecords.map(r => r.id));
          const unsynced = localRecords.filter(r => !supabaseIds.has(r.id));
          const merged = [...supabaseRecords, ...unsynced];

          localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(merged));
          window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
          return { success: true, data: merged };
        }
      } catch (err) {
        console.warn('Supabase fetch fallback:', err);
      }
    }

    // 3. Fallback / Safe Merge with Server Records: Never overwrite local data with empty array
    if (serverRecords) {
      const localRecords = this.getEnquiries();
      let finalRecords = serverRecords;
      if (serverRecords.length === 0 && localRecords.length > 0) {
        // Retain existing local enquiries rather than clobbering with empty serverless baseline
        finalRecords = localRecords;
      } else if (serverRecords.length > 0 && localRecords.length > 0) {
        const serverIds = new Set(serverRecords.map(r => r.id));
        const unsynced = localRecords.filter(r => !serverIds.has(r.id));
        finalRecords = [...serverRecords, ...unsynced];
      }

      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(finalRecords));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      return { success: true, data: finalRecords };
    }

    return { success: true, data: this.getEnquiries() };
  },

  recordEnquiry(enquiry: Omit<EnquiryRecord, 'id' | 'createdAt' | 'status'>): EnquiryRecord {
    const existing = this.getEnquiries();
    const newRecord: EnquiryRecord = {
      ...enquiry,
      id: `ENQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 899 + 100)}`,
      createdAt: new Date().toISOString(),
      status: 'new',
    };

    const updated = [newRecord, ...existing];
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to save enquiry to persistent storage:', e);
    }

    // Sync to Shared Server API
    fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord)
    }).catch(() => {});

    // Sync to Supabase if configured
    if (isSupabaseConfigured() && supabase) {
      supabase.from('enquiries').insert({
        id: newRecord.id,
        full_name: newRecord.fullName,
        entity_type: newRecord.entityType || null,
        organization: newRecord.organization || null,
        phone: newRecord.phone,
        email: newRecord.email || null,
        service_category: newRecord.serviceCategory,
        city: newRecord.city,
        urgency: newRecord.urgency === 'Urgent / Approaching Deadline' ? 'statutory-deadline' : 'routine',
        message: newRecord.message,
        status: 'new',
      }).then();
    }

    return newRecord;
  },

  async recordEnquiryAsync(enquiry: Omit<EnquiryRecord, 'id' | 'createdAt' | 'status'>): Promise<{ success: boolean; data?: EnquiryRecord; error?: string }> {
    // 1. Send to Shared Server API
    let rec: EnquiryRecord | null = null;
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiry)
      });

      if (res.ok) {
        const json = await res.json();
        if (json.enquiry) {
          rec = json.enquiry;
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        return { 
          success: false, 
          error: errJson.error || 'Chambers consultation server is currently unreachable. Please connect directly via WhatsApp or telephone (+91 96263 50900).' 
        };
      }
    } catch {
      return {
        success: false,
        error: 'Chambers consultation server is currently unreachable. Please connect directly via WhatsApp or telephone (+91 96263 50900).'
      };
    }

    if (!rec || !rec.id) {
      return {
        success: false,
        error: 'Chambers consultation server did not return a valid consultation reference. Please connect directly via WhatsApp or telephone (+91 96263 50900).'
      };
    }

    const savedRec: EnquiryRecord = rec;
    const existing = this.getEnquiries();
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify([savedRec, ...existing.filter(e => e.id !== savedRec.id)]));
    window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

    // 2. Also persist to Supabase if configured
    if (isSupabaseConfigured() && supabase) {
      supabase.from('enquiries').insert({
        id: savedRec.id,
        full_name: savedRec.fullName,
        entity_type: savedRec.entityType || null,
        organization: savedRec.organization || null,
        phone: savedRec.phone,
        email: savedRec.email || null,
        service_category: savedRec.serviceCategory,
        city: savedRec.city,
        urgency: savedRec.urgency === 'Urgent / Approaching Deadline' ? 'statutory-deadline' : 'routine',
        message: savedRec.message,
        status: 'new',
      }).then();
    }

    return { success: true, data: rec };
  },

  async updateEnquiryStatusAsync(
    id: string,
    status: EnquiryStatus,
    followUpNotes?: string
  ): Promise<{ ok: boolean; success: boolean; enquiry?: EnquiryRecord; error?: string }> {
    const normalizedStatus: EnquiryStatus = status === 'in-review' ? 'in-progress' : status;
    const session = this.getSession();

    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify({
          status: normalizedStatus,
          followUpNotes
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to update enquiry (HTTP ${res.status}).`)
        };
      }

      const existing = this.getEnquiries();
      const index = existing.findIndex(e => e.id === id);
      let updatedEnquiry: EnquiryRecord | undefined = data.enquiry;
      if (index !== -1) {
        existing[index] = updatedEnquiry || {
          ...existing[index],
          status: normalizedStatus,
          followUpNotes: followUpNotes !== undefined ? followUpNotes : existing[index].followUpNotes,
          updatedAt: new Date().toISOString(),
        };
        updatedEnquiry = existing[index];
        localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(existing));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      }

      if (isSupabaseConfigured() && supabase) {
        supabase.from('enquiries').update({
          status: normalizedStatus as 'new' | 'contacted' | 'in-progress' | 'closed',
          follow_up_notes: followUpNotes,
          updated_at: new Date().toISOString(),
        }).eq('id', id).then();
      }

      return { ok: true, success: true, enquiry: updatedEnquiry };
    } catch (err: unknown) {
      return {
        ok: false,
        success: false,
        error: err instanceof Error ? err.message : 'Network error updating enquiry status.'
      };
    }
  },

  updateEnquiryStatus(id: string, status: EnquiryStatus, followUpNotes?: string): boolean {
    const previousRaw = localStorage.getItem(ENQUIRIES_KEY);
    const existing = this.getEnquiries();
    const index = existing.findIndex(e => e.id === id);
    if (index === -1) return false;

    const normalizedStatus: EnquiryStatus = status === 'in-review' ? 'in-progress' : status;

    existing[index] = {
      ...existing[index],
      status: normalizedStatus,
      followUpNotes: followUpNotes !== undefined ? followUpNotes : existing[index].followUpNotes,
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(existing));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to update enquiry status in storage:', e);
      return false;
    }

    const session = this.getSession();
    const rollbackLocal = () => {
      if (previousRaw !== null) localStorage.setItem(ENQUIRIES_KEY, previousRaw);
      else localStorage.removeItem(ENQUIRIES_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    };

    // Sync to Shared Server API (roll back local cache if rejected)
    fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
      },
      body: JSON.stringify({
        status: normalizedStatus,
        followUpNotes
      })
    }).then(res => {
      if (!res.ok) {
        rollbackLocal();
      } else if (isSupabaseConfigured() && supabase) {
        supabase.from('enquiries').update({
          status: normalizedStatus as 'new' | 'contacted' | 'in-progress' | 'closed',
          follow_up_notes: followUpNotes,
          updated_at: new Date().toISOString(),
        }).eq('id', id).then();
      }
    }).catch(() => {
      rollbackLocal();
    });

    return true;
  },

  async deleteEnquiryAsync(id: string): Promise<{ ok: boolean; success: boolean; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to delete enquiry (HTTP ${res.status}).`)
        };
      }

      const existing = this.getEnquiries();
      const filtered = existing.filter(e => e.id !== id);
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(filtered));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      if (isSupabaseConfigured() && supabase) {
        supabase.from('enquiries').delete().eq('id', id).then();
      }

      return { ok: true, success: true };
    } catch (err: unknown) {
      return {
        ok: false,
        success: false,
        error: err instanceof Error ? err.message : 'Network error deleting enquiry.'
      };
    }
  },

  deleteEnquiry(id: string): boolean {
    const previousRaw = localStorage.getItem(ENQUIRIES_KEY);
    const existing = this.getEnquiries();
    const filtered = existing.filter(e => e.id !== id);
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(filtered));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to delete enquiry:', e);
      return false;
    }

    const session = this.getSession();
    const rollbackLocal = () => {
      if (previousRaw !== null) localStorage.setItem(ENQUIRIES_KEY, previousRaw);
      else localStorage.removeItem(ENQUIRIES_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    };

    // Sync to Shared Server API (roll back local cache if rejected)
    fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
    }).then(res => {
      if (!res.ok) {
        rollbackLocal();
      } else if (isSupabaseConfigured() && supabase) {
        supabase.from('enquiries').delete().eq('id', id).then();
      }
    }).catch(() => {
      rollbackLocal();
    });

    return true;
  },

  exportEnquiriesCSV(): string {
    const enquiries = this.getEnquiries();
    if (enquiries.length === 0) return '';

    const headers = [
      'ID',
      'Date',
      'Status',
      'Full Name',
      'Entity Type',
      'Organization',
      'Phone',
      'Email',
      'Service Category',
      'City',
      'Urgency',
      'Message',
      'Follow-Up Notes'
    ];

    const sanitizeCSVField = (val: unknown): string => {
      if (val === null || val === undefined) return '""';
      let str = String(val);
      // Neutralize spreadsheet formula injection (CWE-1236) for =, +, -, @, %, \t, \r
      if (/^[=+\-@%\t\r]/.test(str)) {
        str = "'" + str;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = enquiries.map(e => [
      sanitizeCSVField(e.id),
      sanitizeCSVField(new Date(e.createdAt).toLocaleString('en-IN')),
      sanitizeCSVField(e.status.toUpperCase()),
      sanitizeCSVField(e.fullName),
      sanitizeCSVField(e.entityType),
      sanitizeCSVField(e.organization),
      sanitizeCSVField(e.phone),
      sanitizeCSVField(e.email),
      sanitizeCSVField(e.serviceCategory),
      sanitizeCSVField(e.city),
      sanitizeCSVField(e.urgency),
      sanitizeCSVField(e.message),
      sanitizeCSVField(e.followUpNotes)
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  },

  // ---------------------------------------------------------------------------
  // 2. Content Overrides Storage (Services & FAQs)
  // ---------------------------------------------------------------------------

  getContentOverrides(): StoredContentOverrides {
    try {
      const data = localStorage.getItem(CONTENT_KEY);
      if (!data) return {};
      return JSON.parse(data) as StoredContentOverrides;
    } catch (e) {
      console.error('Failed to load content overrides:', e);
      return {};
    }
  },

  getDeletedPosts(): string[] {
    const current = this.getContentOverrides();
    return normalizeSlugList(current.deletedPosts);
  },

  async fetchContentRemote(): Promise<StoredContentOverrides> {
    const current = this.getContentOverrides();
    const session = this.getSession();

    // 1. Fetch from Shared Server API (authoritative replace)
    try {
      const res = await fetch('/api/content', {
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });
      if (res.ok) {
        const body = await res.json();
        const nextServices: Record<string, AdminService> = {};
        (body.allServices || body.services || []).forEach((s: AdminService) => {
          if (s && s.id) {
            nextServices[s.id] = {
              id: s.id,
              title: s.title,
              shortDescription: s.shortDescription,
              fullDescription: s.fullDescription,
              statutoryFramework: s.statutoryFramework || '',
              targetClients: s.targetClients || '',
              typicalScenarios: s.typicalScenarios || [],
              services: s.services || [],
              iconName: s.iconName || 'Briefcase',
              status: s.status,
              order: s.order,
              seo: s.seo,
              createdAt: s.createdAt,
              updatedAt: s.updatedAt,
              deletedAt: s.deletedAt
            };
          }
        });

        const nextPosts: Record<string, AdminPost> = {};
        (body.allPosts || body.posts || []).forEach((p: AdminPost) => {
          if (p && p.slug) {
            const cleanSlug = p.slug.toLowerCase().trim();
            nextPosts[cleanSlug] = {
              ...p,
              slug: cleanSlug,
              readingTime: normalizeReadingTime(p.readingTime, p.content),
            };
          }
        });

        const nextFaqs: Record<string, AdminFaq> = {};
        (body.allFaqs || body.faqs || []).forEach((f: AdminFaq) => {
          if (f && f.id) {
            nextFaqs[f.id] = {
              id: f.id,
              question: f.question,
              answer: f.answer,
              statuteReference: f.statuteReference || '',
              category: f.category || 'General Practice',
              serviceIds: f.serviceIds || [],
              status: f.status,
              order: f.order,
              createdAt: f.createdAt,
              updatedAt: f.updatedAt,
              deletedAt: f.deletedAt
            };
          }
        });

        const rawDeletedPosts = Array.isArray(body.deletedPosts)
          ? normalizeSlugList(body.deletedPosts)
          : normalizeSlugList(current.deletedPosts);
        const nextDeletedPosts = rawDeletedPosts.filter(slug => !nextPosts[slug]);

        const next: StoredContentOverrides = {
          services: nextServices,
          faqs: nextFaqs,
          posts: nextPosts,
          deletedServices: Array.isArray(body.deletedServices) ? body.deletedServices : (current.deletedServices || []),
          deletedFaqs: Array.isArray(body.deletedFaqs) ? body.deletedFaqs : (current.deletedFaqs || []),
          deletedPosts: nextDeletedPosts,
          slugRedirects: body.slugRedirects && typeof body.slugRedirects === 'object' ? body.slugRedirects : (current.slugRedirects || {}),
        };

        localStorage.setItem(CONTENT_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
        return next;
      }
    } catch {
      // Fall through to Supabase
    }

    // 2. Try Supabase (authoritative replace)
    if (isSupabaseConfigured() && supabase) {
      try {
        const [servicesRes, faqsRes, postsRes, redirectsRes] = await Promise.all([
          supabase.from('content_services').select('*'),
          supabase.from('content_faqs').select('*'),
          supabase.from('content_posts').select('*'),
          supabase.from('slug_redirects').select('*'),
        ]);

        const nextServices: Record<string, AdminService> = {};
        const nextDeletedServices: AdminService[] = [];
        if (servicesRes.data) {
          servicesRes.data.forEach((s: DbContentService & {
            deleted_at?: string | null;
            typical_scenarios?: unknown;
            sub_services?: unknown;
            icon_name?: string | null;
            seo?: AdminService['seo'] | null;
            created_at?: string | null;
          }) => {
            const mappedSvc: AdminService = {
              id: s.id,
              title: s.title,
              shortDescription: s.short_description,
              fullDescription: s.full_description,
              statutoryFramework: s.statutory_framework || '',
              targetClients: s.target_clients || '',
              typicalScenarios: Array.isArray(s.typical_scenarios) ? s.typical_scenarios.map(String) : [],
              services: Array.isArray(s.sub_services) ? s.sub_services.map(String) : [],
              iconName: s.icon_name || 'Briefcase',
              order: typeof s.display_order === 'number' ? s.display_order : undefined,
              seo: s.seo && typeof s.seo === 'object' ? s.seo : undefined,
              status: s.status,
              createdAt: s.created_at || undefined,
              updatedAt: s.updated_at || undefined,
              deletedAt: s.deleted_at || undefined,
            };
            if (s.deleted_at) {
              nextDeletedServices.push(mappedSvc);
            } else {
              nextServices[s.id] = mappedSvc;
            }
          });
        }

        const nextFaqs: Record<string, AdminFaq> = {};
        const nextDeletedFaqs: AdminFaq[] = [];
        if (faqsRes.data) {
          faqsRes.data.forEach((f: DbContentFaq & { deleted_at?: string | null }) => {
            const mappedFaq: AdminFaq = {
              id: f.id,
              question: f.question,
              answer: f.answer,
              statuteReference: f.statute_reference || '',
              category: 'General Practice',
              status: f.status,
              deletedAt: f.deleted_at || undefined,
            };
            if (f.deleted_at) {
              nextDeletedFaqs.push(mappedFaq);
            } else {
              nextFaqs[f.id] = mappedFaq;
            }
          });
        }

        const nextPosts: Record<string, AdminPost> = {};
        const supabaseDeletedPosts: string[] = [];
        if (postsRes.data) {
          postsRes.data.forEach((p: Record<string, unknown>) => {
            const slug = typeof p.slug === 'string' ? p.slug.toLowerCase().trim() : '';
            if (!slug) return;
            if (p.deleted_at) {
              supabaseDeletedPosts.push(slug);
              return;
            }
            const contentStr = String(p.content || '');
            nextPosts[slug] = {
              slug,
              title: String(p.title || ''),
              excerpt: String(p.excerpt || ''),
              content: contentStr,
              tags: Array.isArray(p.tags) ? p.tags.map(String) : [],
              author: String(p.author || 'CA Kavitha Vijay'),
              authorRole: String(p.author_role || 'Managing Partner'),
              coverImage: String(p.cover_image || ''),
              coverImageAlt: String(p.cover_image_alt || ''),
              draft: Boolean(p.draft),
              readingTime: normalizeReadingTime(p.reading_time, contentStr),
              seo: (p.seo && typeof p.seo === 'object' ? p.seo : undefined) as AdminPost['seo'],
              date: String(p.date || new Date().toISOString()),
              updatedAt: p.updated_at ? String(p.updated_at) : undefined,
            };
          });
        }

        const nextRedirects: Record<string, string> = {};
        if (!redirectsRes.error && Array.isArray(redirectsRes.data)) {
          redirectsRes.data.forEach((r: { old_slug?: unknown; new_slug?: unknown }) => {
            const oldS = typeof r.old_slug === 'string' ? r.old_slug.toLowerCase().trim() : '';
            const newS = typeof r.new_slug === 'string' ? r.new_slug.toLowerCase().trim() : '';
            if (oldS && newS && oldS !== newS) {
              nextRedirects[oldS] = newS;
            }
          });
        }

        const next: StoredContentOverrides = {
          services: servicesRes.data ? nextServices : (current.services || {}),
          faqs: faqsRes.data ? nextFaqs : (current.faqs || {}),
          posts: postsRes.data ? nextPosts : (current.posts || {}),
          deletedServices: servicesRes.data ? nextDeletedServices : (current.deletedServices || []),
          deletedFaqs: faqsRes.data ? nextDeletedFaqs : (current.deletedFaqs || []),
          deletedPosts: postsRes.data
            ? normalizeSlugList([...(current.deletedPosts || []), ...supabaseDeletedPosts]).filter(s => !nextPosts[s])
            : normalizeSlugList(current.deletedPosts),
          slugRedirects: !redirectsRes.error && Array.isArray(redirectsRes.data)
            ? nextRedirects
            : (current.slugRedirects || {}),
        };

        localStorage.setItem(CONTENT_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
        return next;
      } catch (e) {
        console.warn('Failed to load remote content from Supabase:', e);
      }
    }

    return current;
  },

  saveServiceOverride(serviceId: string, override: {
    title?: string;
    shortDescription?: string;
    fullDescription?: string;
    statutoryFramework?: string;
    targetClients?: string;
    status?: 'published' | 'draft';
  }): boolean {
    const current = this.getContentOverrides();
    const services = current.services || {};
    services[serviceId] = {
      ...(services[serviceId] || {}),
      ...override,
    };

    current.services = services;
    try {
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to save service override:', e);
      return false;
    }

    const session = this.getSession();

    // Sync to Shared Server API
    fetch(`/api/admin/content/services/${encodeURIComponent(serviceId)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
      },
      body: JSON.stringify(override)
    }).catch(() => {});

    // Sync to Supabase
    if (isSupabaseConfigured() && supabase) {
      supabase.from('content_services').upsert({
        id: serviceId,
        title: override.title || '',
        short_description: override.shortDescription || '',
        full_description: override.fullDescription || '',
        statutory_framework: override.statutoryFramework,
        target_clients: override.targetClients,
        status: override.status || 'published',
        display_order: 1,
      }).then();
    }

    return true;
  },

  saveFAQOverride(faqId: string, override: {
    question?: string;
    answer?: string;
    statuteReference?: string;
    status?: 'published' | 'draft';
  }): boolean {
    const current = this.getContentOverrides();
    const faqs = current.faqs || {};
    faqs[faqId] = {
      ...(faqs[faqId] || {}),
      ...override,
    };

    current.faqs = faqs;
    try {
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to save FAQ override:', e);
      return false;
    }

    const session = this.getSession();

    // Sync to Shared Server API
    fetch(`/api/admin/content/faqs/${encodeURIComponent(faqId)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
      },
      body: JSON.stringify(override)
    }).catch(() => {});

    // Sync to Supabase
    if (isSupabaseConfigured() && supabase) {
      supabase.from('content_faqs').upsert({
        id: faqId,
        question: override.question || '',
        answer: override.answer || '',
        statute_reference: override.statuteReference,
        status: override.status || 'published',
        display_order: 1,
      }).then();
    }

    return true;
  },

  // --- Enhanced Service Management ---

  getAllServices(): AdminService[] {
    const current = this.getContentOverrides();
    const servicesObj = current.services || {};
    return Object.values(servicesObj)
      .filter(s => !s.deletedAt)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  getPublishedServices(): AdminService[] {
    return this.getAllServices().filter(s => s.status === 'published');
  },

  getServiceById(id: string): AdminService | undefined {
    const current = this.getContentOverrides();
    return current.services?.[id];
  },

  getDeletedServices(): AdminService[] {
    const current = this.getContentOverrides();
    return current.deletedServices || [];
  },

  async saveService(
    service: AdminService,
    isNew = false,
    originalSlug?: string
  ): Promise<{ ok: boolean; success: boolean; service?: AdminService; slugRedirects?: Record<string, string>; error?: string }> {
    const session = this.getSession();
    const sourceId = (!isNew && originalSlug ? originalSlug : service.id).trim();
    const endpoint = isNew
      ? '/api/admin/content/services'
      : `/api/admin/content/services/${encodeURIComponent(sourceId)}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(endpoint, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify({ ...service, slug: service.id })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to save service (HTTP ${res.status}).`)
        };
      }

      const saved: AdminService = data.service || service;
      const current = this.getContentOverrides();
      current.services = current.services || {};
      if (!isNew && originalSlug && originalSlug !== saved.id) {
        delete current.services[originalSlug];
      }
      current.deletedServices = (current.deletedServices || []).filter(
        s => s.id !== saved.id && (!originalSlug || s.id !== originalSlug)
      );
      if (data.slugRedirects && typeof data.slugRedirects === 'object') {
        current.slugRedirects = data.slugRedirects;
      } else {
        const nextRedirects: Record<string, string> = { ...(current.slugRedirects || {}) };
        delete nextRedirects[saved.id];
        if (!isNew && originalSlug && originalSlug !== saved.id) {
          for (const [k, v] of Object.entries(nextRedirects)) {
            if (v === originalSlug) {
              if (k === saved.id) {
                delete nextRedirects[k];
              } else {
                nextRedirects[k] = saved.id;
              }
            }
          }
          nextRedirects[originalSlug] = saved.id;
        }
        current.slugRedirects = nextRedirects;
      }
      current.services[saved.id] = saved;
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      // Sync to Supabase if configured
      if (isSupabaseConfigured() && supabase) {
        supabase.from('content_services').upsert({
          id: saved.id,
          title: saved.title || '',
          short_description: saved.shortDescription || '',
          full_description: saved.fullDescription || '',
          statutory_framework: saved.statutoryFramework,
          target_clients: saved.targetClients,
          status: saved.status || 'published',
          display_order: saved.order || 1,
        }).then();
      }

      return { ok: true, success: true, service: saved, slugRedirects: current.slugRedirects };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Network error saving service';
      return { ok: false, success: false, error: errorMsg };
    }
  },

  async saveServiceAsync(
    service: AdminService,
    isNew = false,
    originalSlug?: string
  ): Promise<{ ok: boolean; success: boolean; service?: AdminService; slugRedirects?: Record<string, string>; error?: string }> {
    return this.saveService(service, isNew, originalSlug);
  },

  async deleteService(id: string): Promise<{ success: boolean; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/content/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to delete service' };
      }

      const current = this.getContentOverrides();
      if (current.services && current.services[id]) {
        const removed = { ...current.services[id], deletedAt: new Date().toISOString() };
        delete current.services[id];
        current.deletedServices = current.deletedServices || [];
        current.deletedServices = current.deletedServices.filter(s => s.id !== id);
        current.deletedServices.push(removed);
        localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      }

      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  async recoverService(id: string): Promise<{ success: boolean; service?: AdminService; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/content/services/${encodeURIComponent(id)}/recover`, {
        method: 'POST',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to recover service' };
      }

      const current = this.getContentOverrides();
      current.services = current.services || {};
      if (data.service) {
        current.services[id] = data.service;
      }
      current.deletedServices = (current.deletedServices || []).filter(s => s.id !== id);
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      return { success: true, service: data.service };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  async reorderServices(orderedIds: string[]): Promise<{ success: boolean; services?: AdminService[]; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch('/api/admin/content/services-reorder', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify({ orderedIds })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to reorder services' };
      }

      const current = this.getContentOverrides();
      current.services = current.services || {};
      orderedIds.forEach((id, idx) => {
        if (current.services![id]) {
          current.services![id].order = idx + 1;
        }
      });
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      return { success: true, services: data.services };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  // --- Enhanced FAQ Management ---

  getAllFaqs(): AdminFaq[] {
    const current = this.getContentOverrides();
    const faqsObj = current.faqs || {};
    return Object.values(faqsObj)
      .filter(f => !f.deletedAt)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  getPublishedFaqs(serviceId?: string): AdminFaq[] {
    return this.getAllFaqs()
      .filter(f => f.status === 'published')
      .filter(f => !serviceId || (Array.isArray(f.serviceIds) && f.serviceIds.includes(serviceId)));
  },

  getFaqById(id: string): AdminFaq | undefined {
    const current = this.getContentOverrides();
    return current.faqs?.[id];
  },

  getDeletedFaqs(): AdminFaq[] {
    const current = this.getContentOverrides();
    return current.deletedFaqs || [];
  },

  async saveFaq(faq: AdminFaq, isNew = false): Promise<{ success: boolean; faq?: AdminFaq; error?: string }> {
    const session = this.getSession();
    const endpoint = isNew 
      ? '/api/admin/content/faqs' 
      : `/api/admin/content/faqs/${encodeURIComponent(faq.id)}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(endpoint, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify(faq)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to save FAQ' };
      }

      const saved: AdminFaq = data.faq || faq;
      const current = this.getContentOverrides();
      current.faqs = current.faqs || {};
      current.faqs[saved.id] = saved;
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      // Sync to Supabase if configured
      if (isSupabaseConfigured() && supabase) {
        supabase.from('content_faqs').upsert({
          id: saved.id,
          question: saved.question || '',
          answer: saved.answer || '',
          statute_reference: saved.statuteReference,
          status: saved.status || 'published',
          display_order: saved.order || 1,
        }).then();
      }

      return { success: true, faq: saved };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error saving FAQ' };
    }
  },

  async deleteFaq(id: string): Promise<{ success: boolean; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/content/faqs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to delete FAQ' };
      }

      const current = this.getContentOverrides();
      if (current.faqs && current.faqs[id]) {
        const removed = { ...current.faqs[id], deletedAt: new Date().toISOString() };
        delete current.faqs[id];
        current.deletedFaqs = current.deletedFaqs || [];
        current.deletedFaqs = current.deletedFaqs.filter(f => f.id !== id);
        current.deletedFaqs.push(removed);
        localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      }

      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  async recoverFaq(id: string): Promise<{ success: boolean; faq?: AdminFaq; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/content/faqs/${encodeURIComponent(id)}/recover`, {
        method: 'POST',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to recover FAQ' };
      }

      const current = this.getContentOverrides();
      current.faqs = current.faqs || {};
      if (data.faq) {
        current.faqs[id] = data.faq;
      }
      current.deletedFaqs = (current.deletedFaqs || []).filter(f => f.id !== id);
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      return { success: true, faq: data.faq };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  async reorderFaqs(orderedIds: string[]): Promise<{ success: boolean; faqs?: AdminFaq[]; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch('/api/admin/content/faqs-reorder', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify({ orderedIds })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to reorder FAQs' };
      }

      const current = this.getContentOverrides();
      current.faqs = current.faqs || {};
      orderedIds.forEach((id, idx) => {
        if (current.faqs![id]) {
          current.faqs![id].order = idx + 1;
        }
      });
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      return { success: true, faqs: data.faqs };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  },

  getPosts(): AdminPost[] {
    const current = this.getContentOverrides();
    const deletedSet = new Set(normalizeSlugList(current.deletedPosts));
    const postsObj = current.posts || {};
    return Object.values(postsObj)
      .filter(p => p && p.slug && !deletedSet.has(p.slug.toLowerCase().trim()))
      .map(p => ({
        ...p,
        readingTime: normalizeReadingTime(p.readingTime, p.content),
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getPostBySlug(slug: string): AdminPost | undefined {
    const cleanSlug = (slug || '').toLowerCase().trim();
    if (!cleanSlug) return undefined;
    const current = this.getContentOverrides();
    const deletedSet = new Set(normalizeSlugList(current.deletedPosts));
    if (deletedSet.has(cleanSlug)) return undefined;
    const post = current.posts?.[cleanSlug];
    if (!post) return undefined;
    return {
      ...post,
      readingTime: normalizeReadingTime(post.readingTime, post.content),
    };
  },

  async savePost(post: AdminPost): Promise<{ ok: boolean; success: boolean; post?: AdminPost; error?: string }> {
    const cleanSlug = (post.slug || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!cleanSlug) {
      return { ok: false, success: false, error: 'A valid URL slug is required.' };
    }

    const session = this.getSession();
    const normalizedMinutes = normalizeReadingTime(post.readingTime, post.content);
    const payload: AdminPost = {
      ...post,
      slug: cleanSlug,
      readingTime: normalizedMinutes,
      updatedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`/api/admin/content/posts/${encodeURIComponent(cleanSlug)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to save article (HTTP ${res.status}).`)
        };
      }

      const rawSaved: AdminPost = data.post || payload;
      const saved: AdminPost = {
        ...rawSaved,
        slug: cleanSlug,
        readingTime: normalizeReadingTime(rawSaved.readingTime, rawSaved.content),
      };
      const current = this.getContentOverrides();
      current.posts = current.posts || {};
      current.posts[cleanSlug] = saved;
      current.deletedPosts = normalizeSlugList(current.deletedPosts).filter(s => s !== cleanSlug);
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      // Sync directly to Supabase if configured client-side
      if (isSupabaseConfigured() && supabase) {
        supabase.from('content_posts').upsert({
          slug: cleanSlug,
          title: saved.title || '',
          excerpt: saved.excerpt || '',
          content: saved.content || '',
          tags: Array.isArray(saved.tags) ? saved.tags : [],
          author: saved.author || 'CA Kavitha Vijay',
          author_role: saved.authorRole || 'Managing Partner',
          cover_image: saved.coverImage || '',
          cover_image_alt: saved.coverImageAlt || '',
          draft: Boolean(saved.draft),
          reading_time: String(saved.readingTime || 5),
          seo: saved.seo || {},
          date: saved.date || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          deleted_at: null,
        }).then();
      }

      return { ok: true, success: true, post: saved };
    } catch (err: unknown) {
      return { ok: false, success: false, error: err instanceof Error ? err.message : 'Network error saving article.' };
    }
  },

  async savePostAsync(post: AdminPost): Promise<{ ok: boolean; success: boolean; post?: AdminPost; error?: string }> {
    return this.savePost(post);
  },

  async deletePost(slug: string): Promise<{ ok: boolean; success: boolean; error?: string }> {
    const cleanSlug = (slug || '').toLowerCase().trim();
    if (!cleanSlug) {
      return { ok: false, success: false, error: 'Article slug is required.' };
    }

    const session = this.getSession();
    try {
      const res = await fetch(`/api/admin/content/posts/${encodeURIComponent(cleanSlug)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        }
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to delete article (HTTP ${res.status}).`)
        };
      }

      const current = this.getContentOverrides();
      if (current.posts && current.posts[cleanSlug]) {
        delete current.posts[cleanSlug];
      }
      current.deletedPosts = Array.isArray(data.deletedPosts)
        ? normalizeSlugList(data.deletedPosts)
        : normalizeSlugList([...(current.deletedPosts || []), cleanSlug]);
      localStorage.setItem(CONTENT_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      if (isSupabaseConfigured() && supabase) {
        const nowIso = new Date().toISOString();
        supabase.from('content_posts')
          .upsert({ slug: cleanSlug, title: cleanSlug, draft: true, deleted_at: nowIso, updated_at: nowIso })
          .then();
      }

      return { ok: true, success: true };
    } catch (err: unknown) {
      return { ok: false, success: false, error: err instanceof Error ? err.message : 'Network error deleting article.' };
    }
  },

  async deletePostAsync(slug: string): Promise<{ ok: boolean; success: boolean; error?: string }> {
    return this.deletePost(slug);
  },

  async resetContentOverridesAsync(): Promise<{ ok: boolean; success: boolean; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch('/api/admin/content/reset', {
        method: 'POST',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to reset content (HTTP ${res.status}).`)
        };
      }
      localStorage.removeItem(CONTENT_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      return { ok: true, success: true };
    } catch (err: unknown) {
      return { ok: false, success: false, error: err instanceof Error ? err.message : 'Network error resetting content.' };
    }
  },

  resetContentOverrides(): boolean {
    try {
      localStorage.removeItem(CONTENT_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to reset content overrides:', e);
      return false;
    }

    const session = this.getSession();
    fetch('/api/admin/content/reset', {
      method: 'POST',
      credentials: 'include',
      headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
    }).catch(() => {});

    return true;
  },

  // ---------------------------------------------------------------------------
  // 3. Settings Overrides Storage (Contact & Chambers)
  // ---------------------------------------------------------------------------

  getSettingsOverrides(): SettingsOverrides {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return {};
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load settings overrides:', e);
      return {};
    }
  },

  async fetchSettingsRemote(): Promise<SettingsOverrides> {
    const pickStats = (raw: Record<string, any> | undefined | null): Partial<SettingsOverrides> => {
      if (!raw || typeof raw !== 'object') return {};
      const out: Partial<SettingsOverrides> = {};
      if (typeof raw.happyClientsCount === 'number' && Number.isFinite(raw.happyClientsCount)) {
        out.happyClientsCount = raw.happyClientsCount;
      }
      if (typeof raw.yearsExperience === 'number' && Number.isFinite(raw.yearsExperience)) {
        out.yearsExperience = raw.yearsExperience;
      }
      if (typeof raw.awardsCount === 'number' && Number.isFinite(raw.awardsCount)) {
        out.awardsCount = raw.awardsCount;
      }
      if (typeof raw.corporateAuditsCount === 'number' && Number.isFinite(raw.corporateAuditsCount)) {
        out.corporateAuditsCount = raw.corporateAuditsCount;
      }
      if (typeof raw.icmaiRank === 'number' && Number.isFinite(raw.icmaiRank)) {
        out.icmaiRank = raw.icmaiRank;
      }
      if (typeof raw.industriesCount === 'number' && Number.isFinite(raw.industriesCount)) {
        out.industriesCount = raw.industriesCount;
      }
      if (typeof raw.practiceCoverageLabel === 'string' && raw.practiceCoverageLabel.trim()) {
        out.practiceCoverageLabel = raw.practiceCoverageLabel.trim();
      }
      return out;
    };

    // 1. Fetch from Shared Server API
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        const localCurrent = this.getSettingsOverrides();
        const derivedWhatsapp = data.whatsappNumber || extractWhatsappNumberFromLink(data.whatsappLink) || localCurrent.whatsappNumber;
        const mapped: SettingsOverrides = {
          ...localCurrent,
          primaryPhone: data.primaryPhone,
          secondaryPhone: data.secondaryPhone,
          email: data.email,
          primaryLocation: data.primaryLocation,
          googleMapsUrl: data.googleMapsUrl,
          whatsappLink: data.whatsappLink,
          ...(derivedWhatsapp ? { whatsappNumber: derivedWhatsapp } : {}),
          openingHours: data.openingHours,
          ...pickStats(data),
        };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(mapped));
        window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
        return mapped;
      }
    } catch {
      // Fall through to Supabase
    }

    // 2. Fetch from Supabase
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('practice_settings')
          .select('*')
          .eq('id', 'primary')
          .single();

        if (!error && data) {
          const localCurrent = this.getSettingsOverrides();
          const derivedWhatsapp = extractWhatsappNumberFromLink(data.whatsapp_link) || localCurrent.whatsappNumber;
          const mapped: SettingsOverrides = {
            ...localCurrent,
            primaryPhone: data.primary_phone,
            secondaryPhone: data.secondary_phone,
            email: data.email,
            primaryLocation: data.primary_location,
            googleMapsUrl: data.google_maps_url,
            whatsappLink: data.whatsapp_link,
            ...(derivedWhatsapp ? { whatsappNumber: derivedWhatsapp } : {}),
            openingHours: data.opening_hours,
            ...pickStats(data.firm_stats),
          };

          localStorage.setItem(SETTINGS_KEY, JSON.stringify(mapped));
          window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
          return mapped;
        }
      } catch {
        // Use local cache
      }
    }

    return this.getSettingsOverrides();
  },

  async saveSettingsOverridesAsync(
    settings: SettingsOverrides
  ): Promise<{ ok: boolean; success: boolean; settings?: SettingsOverrides; error?: string }> {
    const current = this.getSettingsOverrides();
    const merged = syncWhatsappOverrides(settings, current);
    const session = this.getSession();

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify(merged)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to save settings (HTTP ${res.status}).`)
        };
      }

      const saved: SettingsOverrides = data.settings ? syncWhatsappOverrides(data.settings, merged) : merged;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(saved));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));

      // Sync to Supabase
      if (isSupabaseConfigured() && supabase) {
        const baseRow = {
          id: 'primary',
          primary_phone: saved.primaryPhone || '+91 96263 50900',
          secondary_phone: saved.secondaryPhone,
          email: saved.email || 'cakavithasrj@gmail.com',
          primary_location: saved.primaryLocation || '19-12-46, 1st Floor, Near Bairagipetteda Arch, Tirupati, Andhra Pradesh 517501, India',
          google_maps_url: saved.googleMapsUrl || 'https://maps.app.goo.gl/p9ToGUtxqYDCghpF6',
          whatsapp_link: saved.whatsappLink || 'https://wa.me/917989453906',
          opening_hours: saved.openingHours || 'Mon - Sat: 9:30 AM - 7:30 PM | Sun: Closed / Prior Appointment Only',
        };
        const firmStatsPayload = {
          happyClientsCount: saved.happyClientsCount,
          yearsExperience: saved.yearsExperience,
          awardsCount: saved.awardsCount,
          corporateAuditsCount: saved.corporateAuditsCount,
          icmaiRank: saved.icmaiRank,
          industriesCount: saved.industriesCount,
          practiceCoverageLabel: saved.practiceCoverageLabel,
        };
        supabase.from('practice_settings').upsert({
          ...baseRow,
          firm_stats: firmStatsPayload,
        }).then(({ error }) => {
          if (error && supabase) {
            supabase.from('practice_settings').upsert(baseRow).then();
          }
        });
      }

      return { ok: true, success: true, settings: saved };
    } catch (err: unknown) {
      return {
        ok: false,
        success: false,
        error: err instanceof Error ? err.message : 'Network error saving settings.'
      };
    }
  },

  saveSettingsOverrides(settings: SettingsOverrides): boolean {
    const previousRaw = localStorage.getItem(SETTINGS_KEY);
    let merged: SettingsOverrides = settings;
    try {
      const current = this.getSettingsOverrides();
      merged = syncWhatsappOverrides(settings, current);
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to save settings overrides:', e);
      return false;
    }

    const session = this.getSession();
    const rollbackLocal = () => {
      if (previousRaw !== null) localStorage.setItem(SETTINGS_KEY, previousRaw);
      else localStorage.removeItem(SETTINGS_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    };

    // Sync to Shared Server API (roll back local cache if rejected)
    fetch('/api/admin/settings', {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { 'Authorization': `Bearer ${session.token}` } : {})
      },
      body: JSON.stringify(merged)
    }).then(res => {
      if (!res.ok) {
        rollbackLocal();
        return;
      }
      // Sync to Supabase after server confirmation
      if (isSupabaseConfigured() && supabase) {
        const baseRow = {
          id: 'primary',
          primary_phone: merged.primaryPhone || '+91 96263 50900',
          secondary_phone: merged.secondaryPhone,
          email: merged.email || 'cakavithasrj@gmail.com',
          primary_location: merged.primaryLocation || '19-12-46, 1st Floor, Near Bairagipetteda Arch, Tirupati, Andhra Pradesh 517501, India',
          google_maps_url: merged.googleMapsUrl || 'https://maps.app.goo.gl/p9ToGUtxqYDCghpF6',
          whatsapp_link: merged.whatsappLink || 'https://wa.me/917989453906',
          opening_hours: merged.openingHours || 'Mon - Sat: 9:30 AM - 7:30 PM | Sun: Closed / Prior Appointment Only',
        };
        const firmStatsPayload = {
          happyClientsCount: merged.happyClientsCount,
          yearsExperience: merged.yearsExperience,
          awardsCount: merged.awardsCount,
          corporateAuditsCount: merged.corporateAuditsCount,
          icmaiRank: merged.icmaiRank,
          industriesCount: merged.industriesCount,
          practiceCoverageLabel: merged.practiceCoverageLabel,
        };
        supabase.from('practice_settings').upsert({
          ...baseRow,
          firm_stats: firmStatsPayload,
        }).then(({ error }) => {
          // Fallback if Supabase schema hasn't run firm_stats migration yet
          if (error && supabase) {
            supabase.from('practice_settings').upsert(baseRow).then();
          }
        });
      }
    }).catch(() => {
      rollbackLocal();
    });

    return true;
  },

  async resetSettingsOverridesAsync(): Promise<{ ok: boolean; success: boolean; error?: string }> {
    const session = this.getSession();
    try {
      const res = await fetch('/api/admin/settings/reset', {
        method: 'POST',
        credentials: 'include',
        headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          success: false,
          error: data.error || (res.status === 401
            ? 'Your admin session expired. Please sign in again.'
            : `Failed to reset settings (HTTP ${res.status}).`)
        };
      }
      localStorage.removeItem(SETTINGS_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
      return { ok: true, success: true };
    } catch (err: unknown) {
      return { ok: false, success: false, error: err instanceof Error ? err.message : 'Network error resetting settings.' };
    }
  },

  resetSettingsOverrides(): boolean {
    try {
      localStorage.removeItem(SETTINGS_KEY);
      window.dispatchEvent(new CustomEvent(FIRM_DATA_UPDATE_EVENT));
    } catch (e) {
      console.error('Failed to reset settings overrides:', e);
      return false;
    }

    const session = this.getSession();
    fetch('/api/admin/settings/reset', {
      method: 'POST',
      credentials: 'include',
      headers: session ? { 'Authorization': `Bearer ${session.token}` } : {}
    }).catch(() => {});

    return true;
  },

  // ---------------------------------------------------------------------------
  // 4. Admin Authentication & Session Management
  // ---------------------------------------------------------------------------

  async authenticateAsync(usernameOrEmail: string, password: string): Promise<{ success: boolean; error?: string; session?: AdminSession }> {
    const cleanIdentity = usernameOrEmail.trim().toLowerCase();
    const cleanPass = password.trim();

    let serverFallbackReason: string | null = null;

    // 1. Authenticate with Shared Server API
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanIdentity,
          password: cleanPass
        })
      });

      const body = await res.json().catch(() => null);
      if (res.ok && body?.session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(body.session));
        return { success: true, session: body.session };
      }

      if (res.status === 429 || res.status === 401 || res.status === 400) {
        return {
          success: false,
          error: body?.error || 'Authentication rejected by practice server.'
        };
      }

      serverFallbackReason = body?.error || `Practice server returned HTTP ${res.status}.`;
    } catch {
      serverFallbackReason = 'Authentication server is unreachable.';
    }

    // 2. Supabase Cloud Auth Attempt (when local server is unconfigured 503 or unreachable)
    if (isSupabaseConfigured() && supabase) {
      try {
        const emailToUse = cleanIdentity.includes('@') 
          ? cleanIdentity 
          : `${cleanIdentity}@kavithaca.in`;

        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailToUse,
          password: cleanPass,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data.session && data.user) {
          const session: AdminSession = {
            token: data.session.access_token,
            user: {
              username: data.user.email || cleanIdentity,
              displayName: data.user.user_metadata?.full_name || 'Authorized Administrator',
              role: 'Managing Partner',
              lastLogin: new Date().toISOString(),
            },
            expiresAt: Date.now() + 60 * 60 * 1000,
          };

          sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
          return { success: true, session };
        }
      } catch (err) {
        console.warn('Supabase auth attempt:', err);
      }
    }

    if (serverFallbackReason) {
      return {
        success: false,
        error: serverFallbackReason
      };
    }

    // 3. Local fallback authentication (restricted to development/QA evaluation only)
    if (import.meta.env.DEV) {
      return this.authenticate(cleanIdentity, cleanPass);
    }

    return {
      success: false,
      error: 'Authentication failed. Please verify credentials with the practice server.'
    };
  },

  authenticate(_username: string, _password: string): { success: boolean; error?: string; session?: AdminSession } {
    // Direct client-side authentication is strictly disabled across all environments to prevent credential leakage in bundle
    return {
      success: false,
      error: 'Direct client-side authentication is disabled. Authentication must be verified securely via server-side endpoints.'
    };
  },

    createDevSession(): AdminSession | null {
    if (!import.meta.env.DEV) return null;
    const session: AdminSession = {
      token: `sess_dev_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
      user: {
        username: 'kavitha',
        displayName: 'CA Kavitha Vijay',
        role: 'Managing Partner',
        lastLogin: new Date().toISOString()
      },
      expiresAt: Date.now() + 60 * 60 * 1000
    };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    } catch {
      return null;
    }
  },

  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Please enter a valid practice email address.' };
    }

    if (isSupabaseConfigured() && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}${ADMIN_ROUTES.login}?reset=true`,
        });

        if (error) {
          return { success: false, message: error.message, error: error.message };
        }

        return { 
          success: true, 
          message: `Password reset instructions have been dispatched to ${cleanEmail}. Please inspect your inbox.` 
        };
      } catch (e) {
        return { success: false, message: (e as Error).message };
      }
    }

    return {
      success: false,
      message: 'Email password recovery is unavailable in local server mode (Supabase Auth is not configured). Sign in and change your password under Practice Settings → Account & Security, or update ADMIN_PASSWORD / ADMIN_KAVITHA_PASSWORD on the server.',
      error: 'Supabase Auth is not configured.'
    };
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    const session = this.getSession();

    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.token ? { 'Authorization': `Bearer ${session.token}` } : {})
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        this.logout();
        return {
          success: true,
          message: data.message || 'Password updated successfully. All existing sessions have been terminated. Please log in with your new password.'
        };
      }

      return {
        success: false,
        error: data?.error || `Failed to update password (HTTP ${res.status}).`
      };
    } catch (err) {
      return {
        success: false,
        error: (err as Error).message || 'Network error while attempting to update password.'
      };
    }
  },

  async validateSession(): Promise<{ valid: boolean; session?: AdminSession }> {
    const localSession = this.getSession();
    try {
      const res = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'include',
        headers: localSession?.token ? { 'Authorization': `Bearer ${localSession.token}` } : {}
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data?.session) {
        return { valid: true, session: data.session as AdminSession };
      }
    } catch {
      // Treat unreachable or unauthorized as invalid session
    }

    if (localSession) {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {}
    }
    return { valid: false };
  },

  getSession(): AdminSession | null {
    try {
      const data = sessionStorage.getItem(SESSION_KEY);
      if (!data) return null;
      const session: AdminSession = JSON.parse(data);
      if (Date.now() > session.expiresAt) {
        this.logout();
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },

  logout(): void {
    const session = this.getSession();
    try {
      sessionStorage.removeItem(SESSION_KEY);
      fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: session?.token ? { 'Authorization': `Bearer ${session.token}` } : {}
      }).catch(() => {});
      if (isSupabaseConfigured() && supabase) {
        supabase.auth.signOut().catch(() => {});
      }
    } catch (e) {
      console.error('Failed to clear session:', e);
    }
  }
};
