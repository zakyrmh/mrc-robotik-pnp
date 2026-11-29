ALTER TABLE mrc.competition_editions ADD COLUMN deleted_at timestamptz;
ALTER TABLE mrc.categories ADD COLUMN deleted_at timestamptz;
ALTER TABLE mrc.batch_configs ADD COLUMN deleted_at timestamptz;
ALTER TABLE mrc.teams ADD COLUMN deleted_at timestamptz;

CREATE POLICY "Operational teams exclude archived records" ON mrc.teams
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (deleted_at IS NULL) WITH CHECK (deleted_at IS NULL);

ALTER POLICY "Super admin reads edition drafts" ON mrc.competition_editions
  USING (deleted_at IS NULL AND mrc.is_edition_super_admin());
ALTER POLICY "Super admin reads draft categories" ON mrc.categories
  USING (deleted_at IS NULL AND mrc.is_edition_super_admin());
ALTER POLICY "Super admin reads draft batches" ON mrc.batch_configs
  USING (deleted_at IS NULL AND mrc.is_edition_super_admin());
ALTER POLICY "Publik dapat membaca edisi aktif" ON mrc.competition_editions
  USING (deleted_at IS NULL AND is_active);
ALTER POLICY "Publik dapat membaca kategori aktif" ON mrc.categories
  USING (deleted_at IS NULL AND is_active AND EXISTS (
    SELECT 1 FROM mrc.competition_editions AS e WHERE e.id = edition_id AND e.is_active AND e.deleted_at IS NULL
  ));
ALTER POLICY "Publik dapat membaca batch aktif" ON mrc.batch_configs
  USING (deleted_at IS NULL AND EXISTS (
    SELECT 1 FROM mrc.categories AS c
    JOIN mrc.competition_editions AS e ON e.id = c.edition_id
    WHERE c.id = category_id AND c.is_active AND c.deleted_at IS NULL AND e.is_active AND e.deleted_at IS NULL
  ));

-- Protect every reservation path, including the existing checkout RPC that bypasses RLS.
CREATE FUNCTION mrc.guard_edition_reservation()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF NEW.quota_reserved > OLD.quota_reserved AND (
    NEW.deleted_at IS NOT NULL OR NOT EXISTS (
      SELECT 1 FROM mrc.categories AS c
      JOIN mrc.competition_editions AS e ON e.id = c.edition_id
      WHERE c.id = NEW.category_id AND c.is_active AND c.deleted_at IS NULL
        AND e.is_active AND e.deleted_at IS NULL
    )
  ) THEN
    RAISE EXCEPTION 'Category is not available for registration' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER guard_edition_reservation BEFORE UPDATE OF quota_reserved ON mrc.batch_configs
  FOR EACH ROW EXECUTE FUNCTION mrc.guard_edition_reservation();

-- Reject attempts to populate a deleted edition via the older category setup RPC.
CREATE FUNCTION mrc.guard_deleted_category_parent()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM mrc.competition_editions WHERE id = NEW.edition_id AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Edition is deleted' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER guard_deleted_category_parent BEFORE INSERT OR UPDATE OF edition_id ON mrc.categories
  FOR EACH ROW EXECUTE FUNCTION mrc.guard_deleted_category_parent();

CREATE FUNCTION mrc.update_edition_details(p_edition uuid, p_code text, p_name text, p_freeze_at timestamptz)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  previous mrc.competition_editions;
  updated mrc.competition_editions;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO previous FROM mrc.competition_editions
    WHERE id = p_edition AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND OR p_code IS NULL OR p_code !~ '^[A-Z0-9][A-Z0-9-]{0,19}$'
      OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 100
      OR (p_freeze_at IS NOT NULL AND (
        NOT isfinite(p_freeze_at) OR p_freeze_at <= now() OR previous.data_freeze_at <= now()
        OR EXISTS (
          SELECT 1 FROM mrc.batch_configs AS b JOIN mrc.categories AS c ON c.id = b.category_id
          WHERE c.edition_id = p_edition AND c.deleted_at IS NULL AND b.deleted_at IS NULL
            AND b.end_date > p_freeze_at
        )
      )) THEN
    RAISE EXCEPTION 'Invalid edition details' USING ERRCODE = '22023';
  END IF;

  UPDATE mrc.competition_editions SET edition_code = p_code, name = btrim(p_name),
    data_freeze_at = coalesce(p_freeze_at, data_freeze_at)
    WHERE id = p_edition RETURNING * INTO updated;
  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DETAILS_UPDATED', 'competition_editions', p_edition,
    to_jsonb(previous), to_jsonb(updated), 'Perubahan data edisi');
END;
$$;

CREATE FUNCTION mrc.update_category_details(
  p_edition uuid, p_category text, p_name text, p_min_age int, p_max_age int, p_max_members int
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  previous mrc.categories;
  updated mrc.categories;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  PERFORM 1 FROM mrc.competition_editions WHERE id = p_edition AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edition not found' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO previous FROM mrc.categories WHERE id = p_category AND edition_id = p_edition
    AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 100
      OR p_min_age IS NULL OR p_min_age < 0 OR p_max_age < p_min_age
      OR p_max_members IS NULL OR p_max_members < 1 THEN
    RAISE EXCEPTION 'Invalid category details' USING ERRCODE = '22023';
  END IF;

  UPDATE mrc.categories SET name = btrim(p_name), min_age_years = p_min_age,
    max_age_years = p_max_age, max_members_per_team = p_max_members
    WHERE id = p_category RETURNING * INTO updated;
  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'CATEGORY_DETAILS_UPDATED', 'competition_editions', p_edition,
    to_jsonb(previous), to_jsonb(updated), 'Perubahan data kategori');
END;
$$;

CREATE FUNCTION mrc.soft_delete_edition_data(p_edition uuid, p_category text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  deleted_time timestamptz := transaction_timestamp();
  previous_edition mrc.competition_editions;
  previous_category mrc.categories;
  category_ids text[];
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO previous_edition FROM mrc.competition_editions WHERE id = p_edition FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edition not found' USING ERRCODE = '22023';
  END IF;
  IF previous_edition.deleted_at IS NOT NULL THEN
    RETURN;
  END IF;
  IF p_category IS NOT NULL THEN
    SELECT * INTO previous_category FROM mrc.categories
      WHERE id = p_category AND edition_id = p_edition FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Category not found in edition' USING ERRCODE = '22023';
    END IF;
    IF previous_category.deleted_at IS NOT NULL THEN
      RETURN;
    END IF;
  END IF;

  SELECT array_agg(id) INTO category_ids FROM mrc.categories
    WHERE edition_id = p_edition AND (p_category IS NULL OR id = p_category);

  -- Lock batch rows before archiving teams so a concurrent checkout either finishes
  -- first and is archived here, or sees the tombstone and cannot reserve.
  UPDATE mrc.batch_configs SET deleted_at = deleted_time
    WHERE category_id = ANY(category_ids) AND deleted_at IS NULL;
  UPDATE mrc.teams SET deleted_at = deleted_time
    WHERE category_id = ANY(category_ids) AND deleted_at IS NULL;
  UPDATE mrc.categories SET is_active = false, deleted_at = deleted_time
    WHERE id = ANY(category_ids) AND deleted_at IS NULL;

  IF p_category IS NULL THEN
    UPDATE mrc.competition_editions SET is_active = false, deleted_at = deleted_time WHERE id = p_edition;
  END IF;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), CASE WHEN p_category IS NULL THEN 'EDITION_SOFT_DELETED' ELSE 'CATEGORY_SOFT_DELETED' END,
    'competition_editions', p_edition,
    CASE WHEN p_category IS NULL THEN to_jsonb(previous_edition) ELSE to_jsonb(previous_category) END,
    jsonb_build_object('deleted_at', deleted_time, 'category_ids', coalesce(to_jsonb(category_ids), '[]'::jsonb)),
    'Pengarsipan oleh Super Admin');
END;
$$;

REVOKE ALL ON FUNCTION mrc.guard_edition_reservation(), mrc.guard_deleted_category_parent(),
  mrc.update_edition_details(uuid, text, text, timestamptz),
  mrc.update_category_details(uuid, text, text, int, int, int),
  mrc.soft_delete_edition_data(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mrc.update_edition_details(uuid, text, text, timestamptz),
  mrc.update_category_details(uuid, text, text, int, int, int),
  mrc.soft_delete_edition_data(uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
