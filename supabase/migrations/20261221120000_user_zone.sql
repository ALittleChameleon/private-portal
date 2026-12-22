-- The zone where each person works. Set by the super administrator; it does
-- not limit permissions, it is shown in their profile and used by the forms.
alter table core.user_profile
  add column zone_id text references core.zone (id);
