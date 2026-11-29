CREATE FUNCTION mrc.is_edition_super_admin()
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM mrc.admin_profiles
    WHERE user_id = auth.uid() AND role = 'SUPER_ADMIN' AND is_active
  );
$$;

REVOKE ALL ON FUNCTION mrc.is_edition_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION mrc.is_edition_super_admin() TO authenticated;

CREATE POLICY "Super admin reads edition drafts" ON mrc.competition_editions
  FOR SELECT TO authenticated USING (mrc.is_edition_super_admin());

CREATE POLICY "Super admin reads draft categories" ON mrc.categories
  FOR SELECT TO authenticated USING (mrc.is_edition_super_admin());

ALTER POLICY "Publik dapat membaca kategori aktif" ON mrc.categories
  USING (is_active AND EXISTS (
    SELECT 1 FROM mrc.competition_editions AS e WHERE e.id = edition_id AND e.is_active
  ));

ALTER POLICY "Publik dapat membaca batch aktif" ON mrc.batch_configs
  USING (EXISTS (
    SELECT 1 FROM mrc.categories AS c
    JOIN mrc.competition_editions AS e ON e.id = c.edition_id
    WHERE c.id = category_id AND c.is_active AND e.is_active
  ));

CREATE POLICY "Super admin reads draft batches" ON mrc.batch_configs
  FOR SELECT TO authenticated USING (mrc.is_edition_super_admin());

CREATE FUNCTION mrc.create_edition_draft(
  p_code text, p_name text, p_freeze_at timestamptz
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_edition mrc.competition_editions;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  IF p_code IS NULL OR p_code !~ '^[A-Z0-9][A-Z0-9-]{0,19}$'
      OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 100
      OR p_freeze_at IS NULL OR NOT isfinite(p_freeze_at) OR p_freeze_at <= now() THEN
    RAISE EXCEPTION 'Invalid edition details' USING ERRCODE = '22023';
  END IF;

  INSERT INTO mrc.competition_editions (edition_code, name, data_freeze_at, is_active)
  VALUES (p_code, btrim(p_name), p_freeze_at, false)
  RETURNING * INTO v_edition;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DRAFT_CREATED', 'competition_editions',
    v_edition.id, to_jsonb(v_edition), 'Inisialisasi edisi kompetisi');
  RETURN v_edition.id;
END;
$$;

CREATE FUNCTION mrc.save_edition_category(
  p_edition uuid, p_category text, p_name text, p_min_age int,
  p_max_age int, p_max_members int, p_batches jsonb
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_edition mrc.competition_editions;
  v_id text;
  v_batch record;
  v_previous_end timestamptz;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_edition FROM mrc.competition_editions WHERE id = p_edition FOR UPDATE;
  IF NOT FOUND OR v_edition.is_active THEN
    RAISE EXCEPTION 'Edition must be a draft' USING ERRCODE = '22023';
  END IF;
  IF p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 100
      OR p_min_age IS NULL OR p_min_age < 0 OR p_max_age < p_min_age
      OR p_max_members IS NULL OR p_max_members < 1
      OR jsonb_typeof(p_batches) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Invalid category details' USING ERRCODE = '22023';
  END IF;
  IF jsonb_array_length(p_batches) <> 2 THEN
    RAISE EXCEPTION 'Both batches are required' USING ERRCODE = '22023';
  END IF;

  IF p_category IS NULL THEN
    INSERT INTO mrc.categories (id, edition_id, name, min_age_years, max_age_years, max_members_per_team)
    VALUES (left(replace(gen_random_uuid()::text, '-', ''), 30), p_edition, btrim(p_name), p_min_age, p_max_age, p_max_members)
    RETURNING id INTO v_id;
  ELSE
    UPDATE mrc.categories
    SET name = btrim(p_name), min_age_years = p_min_age, max_age_years = p_max_age, max_members_per_team = p_max_members
    WHERE id = p_category AND edition_id = p_edition AND is_active
    RETURNING id INTO v_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Category not found in edition' USING ERRCODE = '22023';
    END IF;
  END IF;

  FOR v_batch IN
    SELECT * FROM jsonb_to_recordset(p_batches) AS b (
      batch_number int, price numeric(12,2), quota_allocated int, start_date timestamptz, end_date timestamptz
    ) ORDER BY batch_number
  LOOP
    IF v_batch.batch_number IS DISTINCT FROM (CASE WHEN v_previous_end IS NULL THEN 1 ELSE 2 END)
        OR v_batch.price IS NULL OR v_batch.price < 0 OR v_batch.price = 'NaN'::numeric
        OR v_batch.quota_allocated IS NULL OR v_batch.quota_allocated < 0
        OR v_batch.start_date IS NULL OR v_batch.end_date IS NULL
        OR NOT isfinite(v_batch.start_date) OR NOT isfinite(v_batch.end_date)
        OR v_batch.start_date >= v_batch.end_date OR v_batch.end_date > v_edition.data_freeze_at
        OR v_batch.start_date < v_previous_end THEN
      RAISE EXCEPTION 'Invalid batch price, quota or schedule' USING ERRCODE = '22023';
    END IF;
    INSERT INTO mrc.batch_configs (category_id, batch_number, price, quota_allocated, start_date, end_date)
    VALUES (v_id, v_batch.batch_number, v_batch.price, v_batch.quota_allocated, v_batch.start_date, v_batch.end_date)
    ON CONFLICT (category_id, batch_number) DO UPDATE SET
      price = excluded.price, quota_allocated = excluded.quota_allocated,
      start_date = excluded.start_date, end_date = excluded.end_date
    WHERE mrc.batch_configs.quota_reserved = 0 AND mrc.batch_configs.quota_paid = 0;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Batch already has registrations' USING ERRCODE = '22023';
    END IF;
    v_previous_end := v_batch.end_date;
  END LOOP;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, new_data, reason)
  VALUES (auth.uid(), 'EDITION_CATEGORY_SAVED', 'competition_editions', p_edition,
    jsonb_build_object('category_id', v_id, 'batches', p_batches), 'Persiapan kategori dan batch');
END;
$$;

CREATE FUNCTION mrc.activate_edition(p_edition uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_edition mrc.competition_editions;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  PERFORM pg_advisory_xact_lock(75242027);
  SELECT * INTO v_edition FROM mrc.competition_editions WHERE id = p_edition FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edition not found' USING ERRCODE = '22023';
  END IF;
  IF v_edition.is_active THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM mrc.competition_editions WHERE is_active)
      OR v_edition.data_freeze_at <= now()
      OR NOT EXISTS (SELECT 1 FROM mrc.categories WHERE edition_id = p_edition AND is_active)
      OR EXISTS (
        SELECT 1
        FROM mrc.categories AS c
        LEFT JOIN mrc.batch_configs AS b1 ON b1.category_id = c.id AND b1.batch_number = 1
        LEFT JOIN mrc.batch_configs AS b2 ON b2.category_id = c.id AND b2.batch_number = 2
        WHERE c.edition_id = p_edition AND c.is_active AND (
          b1.id IS NULL OR b2.id IS NULL OR b1.start_date >= b1.end_date
          OR b1.end_date > b2.start_date OR b2.start_date >= b2.end_date
          OR b2.end_date > v_edition.data_freeze_at OR b2.end_date <= now()
        )
      ) THEN
    RAISE EXCEPTION 'Edition is incomplete or another edition is active' USING ERRCODE = '22023';
  END IF;
  UPDATE mrc.competition_editions SET is_active = true WHERE id = p_edition;
  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'EDITION_ACTIVATED', 'competition_editions', p_edition,
    jsonb_build_object('is_active', false), jsonb_build_object('is_active', true), 'Publikasi edisi kompetisi');
END;
$$;

REVOKE ALL ON FUNCTION mrc.create_edition_draft(text, text, timestamptz),
  mrc.save_edition_category(uuid, text, text, int, int, int, jsonb),
  mrc.activate_edition(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION mrc.create_edition_draft(text, text, timestamptz),
  mrc.save_edition_category(uuid, text, text, int, int, int, jsonb),
  mrc.activate_edition(uuid) TO authenticated;

NOTIFY pgrst, 'reload schema';
