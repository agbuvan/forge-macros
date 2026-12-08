alter table forge_users
  add column if not exists password_hash text;

create unique index if not exists forge_users_email_unique
  on forge_users (lower(email))
  where email is not null;
