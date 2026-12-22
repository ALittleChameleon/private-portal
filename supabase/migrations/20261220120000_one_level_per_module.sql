-- Permissions become one level per module, valid in every zone, plus the
-- portal-wide super administrator (role 'admin', with no module). Zones stay in
-- core.zone for the forms; they no longer limit permissions.

alter table core.user_module_role drop constraint local_admin_has_zone;
alter table core.user_module_role drop constraint admin_is_global;

-- A level that covered every module becomes one row per module.
insert into core.user_module_role (user_id, role_id, module_id, granted_by, created_at)
select assigned.user_id, assigned.role_id, module.id, assigned.granted_by, assigned.created_at
from core.user_module_role as assigned
cross join core.module
where assigned.role_id <> 'admin' and assigned.module_id is null
on conflict do nothing;

delete from core.user_module_role where role_id <> 'admin' and module_id is null;

-- Several levels in one module (for instance, one per zone) keep the highest.
delete from core.user_module_role as assigned
using (
  select
    id,
    row_number() over (
      partition by user_id, module_id
      order by
        array_position(array['local_admin', 'management', 'supervisor', 'operator'], role_id),
        id
    ) as rank
  from core.user_module_role
  where role_id <> 'admin'
) as ranked
where assigned.id = ranked.id and ranked.rank > 1;

-- Also drops the old unique constraint, which included the zone.
alter table core.user_module_role drop column zone_id;

alter table core.user_module_role
  add constraint admin_is_portal_wide check ((role_id = 'admin') = (module_id is null));

-- One level per person and module; the null module is the super administrator.
create unique index user_module_role_one_level
  on core.user_module_role (user_id, module_id) nulls not distinct;

comment on column core.user_module_role.module_id is 'Null only for the super administrator.';
