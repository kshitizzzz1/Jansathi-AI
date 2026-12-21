-- STAGE 1. Review and apply only with owner approval. No application data changes.
begin;
create schema if not exists jansathi_private;
revoke all on schema jansathi_private from public, anon, authenticated;
create table if not exists jansathi_private.rpc_guard (
  singleton boolean primary key default true check(singleton),
  secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$')
);
alter table jansathi_private.rpc_guard enable row level security;
revoke all on jansathi_private.rpc_guard from public, anon, authenticated;
-- The owner must provision one random 32-byte secret's SHA-256 hash separately.
-- Never place the actual secret, hash or service-role key in source code.
create or replace function public.jansathi_guest_check_server(p_gateway_secret text, client_hash text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_gateway_secret is null or length(p_gateway_secret)<32 or length(p_gateway_secret)>256
 or not exists(select 1 from jansathi_private.rpc_guard where singleton and secret_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_gateway_secret,'UTF8')),'hex')) then
  return false;
 end if;
 return public.jansathi_guest_check(client_hash);
end; $$;
create or replace function public.jansathi_whatsapp_claim_server(p_gateway_secret text,p_secret text,p_id text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_gateway_secret is null or length(p_gateway_secret)<32 or length(p_gateway_secret)>256
 or not exists(select 1 from jansathi_private.rpc_guard where singleton and secret_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_gateway_secret,'UTF8')),'hex')) then
  return false;
 end if;
 return public.jansathi_whatsapp_claim(p_secret,p_id);
end; $$;
revoke all on function public.jansathi_guest_check_server(text,text),public.jansathi_whatsapp_claim_server(text,text,text) from public, anon, authenticated;
grant execute on function public.jansathi_guest_check_server(text,text),public.jansathi_whatsapp_claim_server(text,text,text) to anon;
commit;
