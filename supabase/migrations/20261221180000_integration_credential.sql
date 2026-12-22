-- Access the portal holds to outside services (John Deere). Tokens are stored
-- encrypted by the server; the key lives only in its environment variables.
create table core.integration_credential (
  provider text primary key,
  refresh_token text not null,
  access_token text not null,
  access_token_expires_at timestamptz not null,
  connected_by uuid references core.user_profile (id) on delete set null,
  connected_at timestamptz not null default now()
);

-- No policies: only the server reads it.
alter table core.integration_credential enable row level security;
