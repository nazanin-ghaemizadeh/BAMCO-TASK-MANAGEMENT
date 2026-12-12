DO $migration$
DECLARE ws text;
BEGIN
  FOREACH ws IN ARRAY ARRAY['public','bamco_process','bamco_quality'] LOOP
    EXECUTE format($ddl$
      ALTER TABLE %1$I.tool_assets ADD COLUMN photo_data text
        CHECK (photo_data IS NULL OR (length(photo_data) <= 180000 AND photo_data ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'));
      GRANT SELECT(photo_data), INSERT(photo_data), UPDATE(photo_data) ON %1$I.tool_assets TO authenticated;
    $ddl$,ws);
  END LOOP;
END $migration$;
NOTIFY pgrst, 'reload schema';
