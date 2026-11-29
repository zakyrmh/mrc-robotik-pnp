CREATE TABLE mrc.event_agenda (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES mrc.competition_editions(id),
  section text NOT NULL CHECK (section IN ('pendaftaran', 'hari-1', 'hari-2')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  start_date date NOT NULL CHECK (isfinite(start_date)),
  end_date date CHECK (isfinite(end_date) AND end_date >= start_date),
  clock text NOT NULL DEFAULT '' CHECK (char_length(clock) <= 80),
  location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 160),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 1000),
  is_published boolean NOT NULL DEFAULT false,
  deleted_at timestamptz
);

CREATE INDEX event_agenda_edition_date_idx ON mrc.event_agenda (edition_id, start_date, id)
  WHERE deleted_at IS NULL;

REVOKE ALL ON mrc.event_agenda FROM PUBLIC, anon, authenticated;
GRANT SELECT ON mrc.event_agenda TO anon, authenticated;

ALTER TABLE mrc.event_agenda ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published active agenda" ON mrc.event_agenda FOR SELECT TO anon, authenticated
  USING (deleted_at IS NULL AND is_published AND EXISTS (
    SELECT 1 FROM mrc.competition_editions e WHERE e.id = edition_id AND e.is_active AND e.deleted_at IS NULL
  ));

CREATE POLICY "Super admin reads edition agenda" ON mrc.event_agenda FOR SELECT TO authenticated
  USING (deleted_at IS NULL AND (SELECT mrc.is_edition_super_admin()) AND EXISTS (
    SELECT 1 FROM mrc.competition_editions e WHERE e.id = edition_id AND e.deleted_at IS NULL
  ));

CREATE FUNCTION mrc.manage_event_agenda(
  p_edition uuid,
  p_entry uuid,
  p_operation text,
  p_fields jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  previous mrc.event_agenda;
  updated mrc.event_agenda;
BEGIN
  IF NOT mrc.is_edition_super_admin() THEN
    RAISE EXCEPTION 'Super Admin required' USING ERRCODE = '42501';
  END IF;

  PERFORM 1 FROM mrc.competition_editions WHERE id = p_edition AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Edition not found' USING ERRCODE = '22023';
  END IF;

  IF p_entry IS NOT NULL THEN
    SELECT * INTO previous FROM mrc.event_agenda WHERE id = p_entry AND edition_id = p_edition
      AND deleted_at IS NULL FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Agenda not found' USING ERRCODE = '22023';
    END IF;
  END IF;

  IF p_operation = 'save' THEN
    IF p_entry IS NULL THEN
      INSERT INTO mrc.event_agenda (edition_id, section, title, start_date, end_date, clock, location, note)
      VALUES (p_edition, p_fields->>'section', btrim(p_fields->>'title'), (p_fields->>'start_date')::date,
        (p_fields->>'end_date')::date, coalesce(p_fields->>'clock', ''), coalesce(p_fields->>'location', ''), coalesce(p_fields->>'note', ''))
      RETURNING * INTO updated;
    ELSE
      UPDATE mrc.event_agenda SET section = p_fields->>'section', title = btrim(p_fields->>'title'),
        start_date = (p_fields->>'start_date')::date, end_date = (p_fields->>'end_date')::date,
        clock = coalesce(p_fields->>'clock', ''), location = coalesce(p_fields->>'location', ''),
        note = coalesce(p_fields->>'note', '')
      WHERE id = p_entry RETURNING * INTO updated;
    END IF;
  ELSIF p_entry IS NOT NULL AND p_operation IN ('publish', 'unpublish') THEN
    UPDATE mrc.event_agenda SET is_published = p_operation = 'publish'
      WHERE id = p_entry RETURNING * INTO updated;
  ELSIF p_entry IS NOT NULL AND p_operation = 'delete' THEN
    UPDATE mrc.event_agenda SET deleted_at = now(), is_published = false
      WHERE id = p_entry RETURNING * INTO updated;
  ELSE
    RAISE EXCEPTION 'Invalid agenda operation' USING ERRCODE = '22023';
  END IF;

  INSERT INTO mrc.audit_logs (actor_id, action, target_table, target_id, old_data, new_data, reason)
  VALUES (auth.uid(), 'AGENDA_' || upper(p_operation), 'event_agenda', updated.id,
    CASE WHEN p_entry IS NOT NULL THEN to_jsonb(previous) END, to_jsonb(updated), 'Pengelolaan jadwal acara');
  RETURN updated.id;
END;
$$;

REVOKE EXECUTE ON FUNCTION mrc.manage_event_agenda(uuid, uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mrc.manage_event_agenda(uuid, uuid, text, jsonb) TO authenticated;

NOTIFY pgrst, 'reload schema';

CREATE FUNCTION mrc.archive_deleted_edition_agenda()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  UPDATE mrc.event_agenda SET deleted_at = NEW.deleted_at, is_published = false
    WHERE edition_id = NEW.id AND deleted_at IS NULL;
  RETURN NEW;
END;
$$;

CREATE TRIGGER archive_deleted_edition_agenda
  AFTER UPDATE OF deleted_at ON mrc.competition_editions
  FOR EACH ROW
  WHEN (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL)
  EXECUTE FUNCTION mrc.archive_deleted_edition_agenda();

REVOKE EXECUTE ON FUNCTION mrc.archive_deleted_edition_agenda() FROM PUBLIC, anon, authenticated;
