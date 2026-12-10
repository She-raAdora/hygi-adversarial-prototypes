CREATE TABLE public.pathway_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  credential_id text NOT NULL UNIQUE,
  pathway_id text NOT NULL,
  score integer NOT NULL,
  completed_at timestamptz NOT NULL,
  renew_by timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pathway_credentials_pathway CHECK (pathway_id = 'social-engineering-defense'),
  CONSTRAINT pathway_credentials_score CHECK (score BETWEEN 12 AND 15),
  CONSTRAINT pathway_credentials_credential_id CHECK (credential_id ~ '^HYGI-SE-[0-9A-F-]{36}$')
);
GRANT ALL ON public.pathway_credentials TO service_role;
ALTER TABLE public.pathway_credentials ENABLE ROW LEVEL SECURITY;