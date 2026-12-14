-- Read-only inventory. Run in YOUR existing Supabase SQL editor.
-- This file creates nothing and does not change data or settings.

select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and left(table_name, 4) = 'nxa_'
order by table_name, ordinal_position;

select c.relname as table_name, c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and left(c.relname, 4) = 'nxa_'
  and c.relkind in ('r', 'p');

select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where (schemaname = 'public' and left(tablename, 4) = 'nxa_')
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and left(table_name, 4) = 'nxa_'
order by table_name, grantee, privilege_type;

select p.proname, pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer, p.proacl as grants,
       pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and left(p.proname, 4) = 'nxa_'
  and p.prokind = 'f';

select id, name, public from storage.buckets where left(id, 4) = 'nxa-';

select pubname, schemaname, tablename
from pg_publication_tables
where schemaname = 'public' and left(tablename, 4) = 'nxa_';