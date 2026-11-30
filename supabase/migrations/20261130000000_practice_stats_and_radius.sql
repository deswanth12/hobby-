-- =============================================================================
-- Migration: 20261130000000_practice_stats_and_radius.sql
-- Description: Adds firm_stats JSONB column to practice_settings so admins
--              can persist Happy Clients, Corporate Audits, Years Experience,
--              and Service Radius across cloud deployments.
-- =============================================================================

ALTER TABLE IF EXISTS public.practice_settings
  ADD COLUMN IF NOT EXISTS firm_stats JSONB DEFAULT '{}'::jsonb;
