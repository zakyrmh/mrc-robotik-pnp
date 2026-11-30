-- Shared edition-level registration schedule (Batch 1 & Batch 2)
-- and allowing new categories to be added to an active edition.

ALTER TABLE mrc.competition_editions
  ADD COLUMN batch1_start_at timestamptz,
  ADD COLUMN batch1_end_at timestamptz,
  ADD COLUMN batch2_start_at timestamptz,
  ADD COLUMN batch2_end_at timestamptz;

UPDATE mrc.competition_editions AS e
SET
  batch1_start_at = s.b1_start,
  batch1_end_at = s.b1_end,
  batch2_start_at = s.b2_start,
  batch2_end_at = s.b2_end
FROM (
  SELECT
    c.edition_id,
    min(CASE WHEN b.batch_number = 1 THEN b.start_date END) AS b1_start,
    max(CASE WHEN b.batch_number = 1 THEN b.end_date END) AS b1_end,
    min(CASE WHEN b.batch_number = 2 THEN b.start_date END) AS b2_start,
    max(CASE WHEN b.batch_number = 2 THEN b.end_date END) AS b2_end
  FROM mrc.categories AS c
  JOIN mrc.batch_configs AS b ON b.category_id = c.id AND b.deleted_at IS NULL
  WHERE c.deleted_at IS NULL
  GROUP BY c.edition_id
) AS s
WHERE e.id = s.edition_id;

DROP FUNCTION mrc.create_edition_draft(text, text, timestamptz);

CREATE FUNCTION mrc.create_edition_draft(
  p_code text,
  p_name text,
  p_freeze_at timestamptz,
  p_batch1_start timestamptz,
  p_batch1_end timestamptz,
  p_batch2_start timestamptz,
  p_batch2_end timestamptz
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
      OR p_freeze_at IS NULL OR NOT isfinite(p_freeze_at) OR p_freeze_at <= now()
      OR p_batch1_start IS NULL OR p_batch1_end IS NULL
      OR p_batch2_start IS NULL OR p_batch2_end IS NULL
      OR NOT isfinite(p_batch1_start) OR NOT isfinite(p_batch1_end)
      OR NOT isfinite(p_batch2_start) OR NOT isfinite(p_batch2_end)
      OR p_batch1_start >= p_batch1_end
      OR p_batch1_end > p_batch2_start
      OR p_batch2_start >= p_batch2_end
      OR p_batch2_end > p_freeze_at THEN
    RAISE EXCEPTION 'Invalid edition details' USING ERRCODE = '22023';
  END IF;

  INSERT INTO mrc.competition_editions (
    edition_code, name, data_freeze_at,
    batch1_start_at, batch1_end_at, batch2_start_at, batch2_end_at
  )
  VALUES (
    p_code, btrim(p_name), p_freeze_at,
    p_batch1_start, p_batch1_end, p_batch2_start, p_batch2_end
  )
  RETURNING * INTO v_edition;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DRAFT_CREATED', 'competition_editions',
    v_edition.id, to_jsonb(v_edition), 'Inisialisasi edisi kompetisi');
  RETURN v_edition.id;
END;
$$;

DROP FUNCTION mrc.update_edition_details(uuid, text, text, timestamptz);

CREATE FUNCTION mrc.update_edition_details(
  p_edition uuid,
  p_code text,
  p_name text,
  p_freeze_at timestamptz,
  p_batch1_start timestamptz DEFAULT NULL,
  p_batch1_end timestamptz DEFAULT NULL,
  p_batch2_start timestamptz DEFAULT NULL,
  p_batch2_end timestamptz DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  previous mrc.competition_editions;
  updated mrc.competition_editions;
  v_freeze timestamptz;
  v_b1_start timestamptz;
  v_b1_end timestamptz;
  v_b2_start timestamptz;
  v_b2_end timestamptz;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO previous FROM mrc.competition_editions
    WHERE id = p_edition AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND OR p_code IS NULL OR p_code !~ '^[A-Z0-9][A-Z0-9-]{0,19}$'
      OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'Invalid edition details' USING ERRCODE = '22023';
  END IF;

  v_freeze := coalesce(p_freeze_at, previous.data_freeze_at);
  v_b1_start := coalesce(p_batch1_start, previous.batch1_start_at);
  v_b1_end := coalesce(p_batch1_end, previous.batch1_end_at);
  v_b2_start := coalesce(p_batch2_start, previous.batch2_start_at);
  v_b2_end := coalesce(p_batch2_end, previous.batch2_end_at);

  IF (p_freeze_at IS NOT NULL AND (NOT isfinite(p_freeze_at) OR p_freeze_at <= now() OR previous.data_freeze_at <= now()))
      OR v_b1_start IS NULL OR v_b1_end IS NULL OR v_b2_start IS NULL OR v_b2_end IS NULL
      OR NOT isfinite(v_b1_start) OR NOT isfinite(v_b1_end)
      OR NOT isfinite(v_b2_start) OR NOT isfinite(v_b2_end)
      OR v_b1_start >= v_b1_end
      OR v_b1_end > v_b2_start
      OR v_b2_start >= v_b2_end
      OR v_b2_end > v_freeze THEN
    RAISE EXCEPTION 'Invalid edition details' USING ERRCODE = '22023';
  END IF;

  UPDATE mrc.competition_editions
  SET
    edition_code = p_code,
    name = btrim(p_name),
    data_freeze_at = v_freeze,
    batch1_start_at = v_b1_start,
    batch1_end_at = v_b1_end,
    batch2_start_at = v_b2_start,
    batch2_end_at = v_b2_end
  WHERE id = p_edition
  RETURNING * INTO updated;

  UPDATE mrc.batch_configs AS b
  SET
    start_date = CASE WHEN b.batch_number = 1 THEN v_b1_start ELSE v_b2_start END,
    end_date = CASE WHEN b.batch_number = 1 THEN v_b1_end ELSE v_b2_end END
  FROM mrc.categories AS c
  WHERE b.category_id = c.id
    AND c.edition_id = p_edition
    AND c.deleted_at IS NULL
    AND b.deleted_at IS NULL
    AND b.batch_number IN (1, 2);

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DETAILS_UPDATED', 'competition_editions', p_edition,
    to_jsonb(previous), to_jsonb(updated), 'Perubahan data edisi dan jadwal pendaftaran');
END;
$$;

CREATE OR REPLACE FUNCTION mrc.save_edition_category(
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
  v_expected int := 1;
  v_start timestamptz;
  v_end timestamptz;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_edition FROM mrc.competition_editions
    WHERE id = p_edition AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edition not found' USING ERRCODE = '22023';
  END IF;
  IF p_category IS NOT NULL AND v_edition.is_active THEN
    RAISE EXCEPTION 'Edition must be a draft to reconfigure existing category batches' USING ERRCODE = '22023';
  END IF;
  IF v_edition.batch1_start_at IS NULL OR v_edition.batch1_end_at IS NULL
      OR v_edition.batch2_start_at IS NULL OR v_edition.batch2_end_at IS NULL THEN
    RAISE EXCEPTION 'Edition registration schedule is not configured' USING ERRCODE = '22023';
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
    WHERE id = p_category AND edition_id = p_edition AND is_active AND deleted_at IS NULL
    RETURNING id INTO v_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Category not found in edition' USING ERRCODE = '22023';
    END IF;
  END IF;

  FOR v_batch IN
    SELECT * FROM jsonb_to_recordset(p_batches) AS b (
      batch_number int, price numeric(12,2), quota_allocated int
    ) ORDER BY batch_number
  LOOP
    IF v_batch.batch_number IS DISTINCT FROM v_expected
        OR v_batch.price IS NULL OR v_batch.price < 0 OR v_batch.price = 'NaN'::numeric
        OR v_batch.quota_allocated IS NULL OR v_batch.quota_allocated < 0 THEN
      RAISE EXCEPTION 'Invalid batch price or quota' USING ERRCODE = '22023';
    END IF;
    v_start := CASE WHEN v_batch.batch_number = 1 THEN v_edition.batch1_start_at ELSE v_edition.batch2_start_at END;
    v_end := CASE WHEN v_batch.batch_number = 1 THEN v_edition.batch1_end_at ELSE v_edition.batch2_end_at END;

    INSERT INTO mrc.batch_configs (category_id, batch_number, price, quota_allocated, start_date, end_date)
    VALUES (v_id, v_batch.batch_number, v_batch.price, v_batch.quota_allocated, v_start, v_end)
    ON CONFLICT (category_id, batch_number) DO UPDATE SET
      price = excluded.price, quota_allocated = excluded.quota_allocated,
      start_date = excluded.start_date, end_date = excluded.end_date
    WHERE mrc.batch_configs.quota_reserved = 0 AND mrc.batch_configs.quota_paid = 0;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Batch already has registrations' USING ERRCODE = '22023';
    END IF;
    v_expected := v_expected + 1;
  END LOOP;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, new_data, reason)
  VALUES (auth.uid(), 'EDITION_CATEGORY_SAVED', 'competition_editions', p_edition,
    jsonb_build_object('category_id', v_id, 'batches', p_batches), 'Persiapan kategori dan batch');
END;
$$;

REVOKE ALL ON FUNCTION mrc.create_edition_draft(text, text, timestamptz, timestamptz, timestamptz, timestamptz, timestamptz),
  mrc.update_edition_details(uuid, text, text, timestamptz, timestamptz, timestamptz, timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION mrc.create_edition_draft(text, text, timestamptz, timestamptz, timestamptz, timestamptz, timestamptz),
  mrc.update_edition_details(uuid, text, text, timestamptz, timestamptz, timestamptz, timestamptz, timestamptz) TO authenticated;

NOTIFY pgrst, 'reload schema';
