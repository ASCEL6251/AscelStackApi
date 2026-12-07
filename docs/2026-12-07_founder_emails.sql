-- Run once in Supabase → SQL Editor (project suvzsfncstuvgpvuyioc).
-- Matches FOUNDER_CFO_EMAIL / FOUNDER_CMO_EMAIL now deployed on api.ascelstack.com.
begin;

-- CFO: move the invite to the new Google address. clerk_user_id is cleared so the
-- first sign-in with the new address links it (the old one never signed in).
update public.ascel_members
   set email = 'souvikchowdhury5756@gmail.com', clerk_user_id = null
 where role = 'CFO';

-- CMO: new founder invite. Change display_name if it is spelled differently.
insert into public.ascel_members (email, display_name, role, title)
values ('basakarnab430@gmail.com', 'Arnab Basak', 'CMO', 'Chief Marketing Officer')
on conflict (email) do nothing;

select email, display_name, role, title, clerk_user_id is null as invited
  from public.ascel_members where role in ('CFO', 'CMO');
commit;
