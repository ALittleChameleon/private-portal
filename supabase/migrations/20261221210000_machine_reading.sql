-- Tables of the maintenance module.
create schema maintenance;

-- History of what each machine reported. One row per value, because every value
-- comes with its own time. Hours and fuel are running totals: the use in a
-- period is the difference between two readings.
create table maintenance.machine_reading (
  id bigint generated always as identity primary key,
  pin text not null, -- serial number
  metric text not null check (
    metric in ('operating_hours', 'idle_hours', 'fuel_used_litres', 'tank_percent', 'def_percent')
  ),
  value numeric not null check (value >= 0),
  measured_at timestamptz not null, -- when the machine measured it, not when it was read
  source text not null check (source in ('deere')),
  recorded_at timestamptz not null default now(),
  -- Reading the same value again adds nothing. Also serves the queries by date.
  unique (pin, metric, measured_at, source)
);

-- No policies: only the server reads and writes it.
alter table maintenance.machine_reading enable row level security;
