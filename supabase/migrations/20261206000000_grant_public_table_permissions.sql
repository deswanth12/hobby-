-- =============================================================================
-- Migration: 20261206000000_grant_public_table_permissions.sql
-- Description: Ensures service_role and public API roles have required table
--              grants when projects are provisioned without auto-grant enabled.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON public.content_posts, public.content_services, public.content_faqs, public.practice_settings, public.slug_redirects TO anon, authenticated;
GRANT INSERT ON public.enquiries TO anon, authenticated;
