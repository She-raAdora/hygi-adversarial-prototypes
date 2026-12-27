REVOKE ALL ON public.pitch_material_downloads FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.pitch_material_downloads FROM authenticated;