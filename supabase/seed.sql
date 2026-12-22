-- Seed data: LOCAL development only. Loaded by `npm run db:reset`.
-- One user per level. Password for all of them: rioloa-local
-- Emails are internal addresses (see src/core/session/username.ts).

create temporary table seed_user (username text, name text, zone_id text, role_id text, module_id text);

insert into seed_user values
  ('operador',   'Luis Muñoz',     'antofagasta', 'operator',    'maintenance'),
  ('supervisor', 'Carla Rojas',    'antofagasta', 'supervisor',  'maintenance'),
  ('gerencia',   'Andrea Vidal',   'santiago',    'management',  'maintenance'),
  ('adminlocal', 'Elena Castillo', 'copiapo',     'local_admin', 'maintenance'),
  ('admin',      'Tomás Fuentes',  'santiago',    'admin',       null),
  ('sinrol',     'Pedro Araya',    null,          null,          null);

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
  username || '@usuarios.rioloa.cl',
  extensions.crypt('rioloa-local', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', jsonb_build_object('name', name),
  now(), now(), '', '', '', ''
from seed_user;

insert into auth.identities (
  id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), id, id::text, 'email',
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  now(), now(), now()
from auth.users
where email in (select username || '@usuarios.rioloa.cl' from seed_user);

update core.user_profile as profile
set zone_id = seed_user.zone_id
from seed_user
where profile.username = seed_user.username;

insert into core.user_module_role (user_id, role_id, module_id)
select profile.id, seed_user.role_id, seed_user.module_id
from seed_user
join core.user_profile as profile using (username)
where seed_user.role_id is not null;

drop table seed_user;
