export const SCHEMA_SQL = `
create table if not exists api_keys (
  id uuid primary key,
  user_id text not null,
  name text not null,
  key_hash text not null unique,
  prefix text not null,
  last4 text not null,
  rate_limit_per_minute integer,
  daily_request_quota integer,
  created_at timestamptz not null,
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists api_keys_user_id_idx on api_keys (user_id);
create unique index if not exists api_keys_key_hash_idx on api_keys (key_hash);

create table if not exists usage_records (
  request_id text primary key,
  user_id text not null,
  api_key_id text not null,
  endpoint text not null,
  provider text not null,
  model text,
  status integer not null,
  error_code text,
  latency_ms integer not null,
  total_tokens integer,
  created_at timestamptz not null
);

create index if not exists usage_records_user_created_idx
  on usage_records (user_id, created_at desc);
create index if not exists usage_records_api_key_created_idx
  on usage_records (api_key_id, created_at desc);
`;
