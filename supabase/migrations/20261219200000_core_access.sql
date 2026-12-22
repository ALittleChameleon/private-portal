-- Shared access model: who each person is and what role they have, per module and zone.
--
-- The core schema is not exposed through Supabase's public API: only the
-- portal's /api routes and server pages read it. RLS is the second barrier; with
-- no policies, the public key cannot read or write any row.

create schema core;

create table core.zone (
  id text primary key,
  name text not null unique
);

insert into core.zone (id, name) values
  ('antofagasta', 'Antofagasta'),
  ('copiapo', 'Copiapó'),
  ('santiago', 'Santiago');

-- Ids match ModuleId in src/core/access/permissions.ts.
create table core.module (
  id text primary key
);

insert into core.module (id) values
  ('maintenance'), ('services'), ('commercial'), ('safety');

-- Ids match RoleId in src/core/access/permissions.ts.
create table core.role (
  id text primary key
);

insert into core.role (id) values
  ('operator'), ('supervisor'), ('management'), ('admin'), ('local_admin');

create table core.user_profile (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  full_name text not null,
  created_at timestamptz not null default now()
);

create table core.user_module_role (
  id bigint generated always as identity primary key,
  user_id uuid not null references core.user_profile (id) on delete cascade,
  role_id text not null references core.role (id),
  module_id text references core.module (id),
  zone_id text references core.zone (id),
  granted_by uuid references core.user_profile (id) on delete set null,
  created_at timestamptz not null default now(),

  unique nulls not distinct (user_id, role_id, module_id, zone_id),
  constraint admin_is_global check (role_id <> 'admin' or (module_id is null and zone_id is null)),
  constraint local_admin_has_zone check (role_id <> 'local_admin' or zone_id is not null)
);

comment on column core.user_module_role.module_id is 'Null = every module.';
comment on column core.user_module_role.zone_id is 'Null = every zone.';

alter table core.zone enable row level security;
alter table core.module enable row level security;
alter table core.role enable row level security;
alter table core.user_profile enable row level security;
alter table core.user_module_role enable row level security;

-- Every account gets its profile in the same transaction that creates it. It
-- starts with no roles.
create function core.create_user_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  new_username text := split_part(new.email, '@', 1);
begin
  insert into core.user_profile (id, username, full_name)
  values (
    new.id,
    new_username,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), new_username)
  );
  return new;
end;
$$;

revoke all on function core.create_user_profile() from public;

create trigger create_user_profile
  after insert on auth.users
  for each row execute function core.create_user_profile();
