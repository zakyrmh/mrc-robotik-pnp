-- Auto-create and sync 'Pendaftaran Batch 1' and 'Pendaftaran Batch 2'
-- in mrc.event_agenda from edition-level registration schedules.

ALTER TABLE mrc.event_agenda
  ADD COLUMN source_key text;

CREATE UNIQUE INDEX event_agenda_edition_source_key_uidx
  ON mrc.event_agenda (edition_id, source_key)
  WHERE deleted_at IS NULL AND source_key IS NOT NULL;

CREATE FUNCTION mrc.sync_edition_registration_agenda(p_edition uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_edition mrc.competition_editions;
BEGIN
  SELECT * INTO v_edition FROM mrc.competition_editions
  WHERE id = p_edition AND deleted_at IS NULL;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_edition.batch1_start_at IS NOT NULL AND v_edition.batch1_end_at IS NOT NULL THEN
    INSERT INTO mrc.event_agenda (
      edition_id, source_key, section, title, start_date, end_date, clock, location, note
    )
    VALUES (
      p_edition,
      'batch-1',
      'pendaftaran',
      'Pendaftaran Batch 1',
      (v_edition.batch1_start_at AT TIME ZONE 'Asia/Jakarta')::date,
      (v_edition.batch1_end_at AT TIME ZONE 'Asia/Jakarta')::date,
      'Buka ' || to_char(v_edition.batch1_start_at AT TIME ZONE 'Asia/Jakarta', 'HH24:MI')
        || ' WIB · Tutup ' || to_char(v_edition.batch1_end_at AT TIME ZONE 'Asia/Jakarta', 'HH24:MI') || ' WIB',
      'Online (mrc.robotik-pnp.com)',
      'Pendaftaran peserta lomba gelombang pertama.'
    )
    ON CONFLICT (edition_id, source_key) WHERE deleted_at IS NULL AND source_key IS NOT NULL
    DO UPDATE SET
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      clock = excluded.clock;
  END IF;

  IF v_edition.batch2_start_at IS NOT NULL AND v_edition.batch2_end_at IS NOT NULL THEN
    INSERT INTO mrc.event_agenda (
      edition_id, source_key, section, title, start_date, end_date, clock, location, note
    )
    VALUES (
      p_edition,
      'batch-2',
      'pendaftaran',
      'Pendaftaran Batch 2',
      (v_edition.batch2_start_at AT TIME ZONE 'Asia/Jakarta')::date,
      (v_edition.batch2_end_at AT TIME ZONE 'Asia/Jakarta')::date,
      'Buka ' || to_char(v_edition.batch2_start_at AT TIME ZONE 'Asia/Jakarta', 'HH24:MI')
        || ' WIB · Tutup ' || to_char(v_edition.batch2_end_at AT TIME ZONE 'Asia/Jakarta', 'HH24:MI') || ' WIB',
      'Online (mrc.robotik-pnp.com)',
      'Pendaftaran peserta lomba gelombang kedua.'
    )
    ON CONFLICT (edition_id, source_key) WHERE deleted_at IS NULL AND source_key IS NOT NULL
    DO UPDATE SET
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      clock = excluded.clock;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION mrc.sync_edition_registration_agenda(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION mrc.create_edition_draft(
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

  PERFORM mrc.sync_edition_registration_agenda(v_edition.id);

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DRAFT_CREATED', 'competition_editions',
    v_edition.id, to_jsonb(v_edition), 'Inisialisasi edisi kompetisi');
  RETURN v_edition.id;
END;
$$;

CREATE OR REPLACE FUNCTION mrc.update_edition_details(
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

  PERFORM mrc.sync_edition_registration_agenda(p_edition);

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'EDITION_DETAILS_UPDATED', 'competition_editions', p_edition,
    to_jsonb(previous), to_jsonb(updated), 'Perubahan data edisi dan jadwal pendaftaran');
END;
$$;

-- Backfill existing editions into event_agenda
DO $$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN SELECT id FROM mrc.competition_editions WHERE deleted_at IS NULL LOOP
    PERFORM mrc.sync_edition_registration_agenda(v_id);
  END LOOP;
END;
$$;

NOTIFY pgrst, 'reload schema';
