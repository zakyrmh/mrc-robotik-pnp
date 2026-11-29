CREATE EXTENSION IF NOT EXISTS pg_cron;

CREATE OR REPLACE FUNCTION mrc.fn_rollover_batch_quota()
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  first_batch record;
  second_batch_id uuid;
  unused_quota int;
BEGIN
  FOR first_batch IN
    SELECT b1.id, b1.category_id, b1.quota_allocated, b1.quota_paid, b1.quota_reserved
    FROM mrc.batch_configs AS b1
    JOIN mrc.categories AS c ON c.id = b1.category_id
    JOIN mrc.competition_editions AS e ON e.id = c.edition_id
    WHERE b1.batch_number = 1
      AND b1.end_date <= now()
      AND b1.quota_allocated > b1.quota_paid + b1.quota_reserved
      AND c.is_active AND e.is_active
    ORDER BY b1.category_id
    FOR UPDATE OF b1 SKIP LOCKED
  LOOP
    SELECT id INTO second_batch_id
    FROM mrc.batch_configs
    WHERE category_id = first_batch.category_id AND batch_number = 2
      AND end_date > now()
    FOR UPDATE SKIP LOCKED;

    IF FOUND THEN
      unused_quota := first_batch.quota_allocated - first_batch.quota_paid - first_batch.quota_reserved;

      UPDATE mrc.batch_configs
      SET quota_allocated = quota_allocated - unused_quota
      WHERE id = first_batch.id;

      UPDATE mrc.batch_configs
      SET quota_allocated = quota_allocated + unused_quota
      WHERE id = second_batch_id;
    END IF;
  END LOOP;
END;
$$;

REVOKE EXECUTE ON FUNCTION mrc.fn_rollover_batch_quota() FROM PUBLIC, anon, authenticated;

SELECT cron.schedule(
  'mrc-cleanup-expired-reservations',
  '*/5 * * * *',
  'SELECT mrc.fn_cleanup_expired_orders();'
);

SELECT cron.schedule(
  'mrc-rollover-batch-quota',
  '* * * * *',
  'SELECT mrc.fn_rollover_batch_quota();'
);
