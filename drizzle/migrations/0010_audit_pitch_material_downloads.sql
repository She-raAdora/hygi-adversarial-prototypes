CREATE TABLE public.pitch_material_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL,
  admin_email text,
  file_name text NOT NULL,
  downloaded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pitch_material_downloads_file_name CHECK (
    file_name IN (
      'Hygi_Pitch_Deck_v2.pdf',
      'Hygi_One_Pager_v2.pdf',
      'Hygi_Talk_Track_v2.md'
    )
  )
);

GRANT SELECT ON public.pitch_material_downloads TO authenticated;
GRANT ALL ON public.pitch_material_downloads TO service_role;

ALTER TABLE public.pitch_material_downloads ENABLE ROW LEVEL SECURITY;

CREATE INDEX pitch_material_downloads_downloaded_at_idx
  ON public.pitch_material_downloads (downloaded_at DESC, id DESC);
CREATE INDEX pitch_material_downloads_admin_user_id_idx
  ON public.pitch_material_downloads (admin_user_id);

CREATE POLICY "Verified admins read pitch download history"
ON public.pitch_material_downloads FOR SELECT TO authenticated
USING (
  public.current_user_has_role('admin'::public.app_role)
  AND public.current_session_is_verified()
);