CREATE POLICY "Verified admins read pitch materials"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'pitch-materials'
  AND public.current_user_has_role('admin'::public.app_role)
  AND public.current_session_is_verified()
);

ALTER TABLE public.pathway_credentials
  DROP CONSTRAINT pathway_credentials_pathway,
  DROP CONSTRAINT pathway_credentials_score,
  DROP CONSTRAINT pathway_credentials_credential_id;

ALTER TABLE public.pathway_credentials
  ADD CONSTRAINT pathway_credentials_kind CHECK (
    (pathway_id = 'social-engineering-defense'
      AND score BETWEEN 12 AND 15
      AND credential_id ~ '^HYGI-SE-[0-9A-F-]{36}$')
    OR
    (pathway_id = 'safety-response'
      AND score BETWEEN 1 AND 200
      AND credential_id ~ '^HYGI-SR-[0-9A-F-]{36}$')
  );