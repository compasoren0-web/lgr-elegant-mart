DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id='52a64cda-614d-4734-89b9-a346cb08f2a5' AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Verified owner account not found'; END IF;
 IF EXISTS (SELECT 1 FROM public.user_roles WHERE role='owner' AND user_id <> '52a64cda-614d-4734-89b9-a346cb08f2a5') THEN RAISE EXCEPTION 'Another owner exists'; END IF;
END $$;
CREATE UNIQUE INDEX user_roles_single_owner ON public.user_roles (role) WHERE role='owner';
-- Backfill the newly introduced singleton owner role from the verified existing account.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'owner'::public.app_role FROM auth.users WHERE id='52a64cda-614d-4734-89b9-a346cb08f2a5' AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND (role=_role OR (_role='admin' AND role='owner'))) $$;
COMMENT ON FUNCTION public.has_role(uuid, public.app_role) IS 'Checks effective permissions; owner inherits admin access without an admin role assignment. Role rows remain independent.';
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE ALL ON public.profiles, public.user_roles FROM anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.profiles, public.user_roles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;