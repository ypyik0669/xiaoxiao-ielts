do $$
declare
  current_pk_name text;
  current_pk_columns text[];
begin
  select
    con.conname,
    array_agg(att.attname::text order by cols.ordinality)
  into current_pk_name, current_pk_columns
  from pg_constraint con
  join unnest(con.conkey) with ordinality as cols(attnum, ordinality) on true
  join pg_attribute att
    on att.attrelid = con.conrelid
   and att.attnum = cols.attnum
  where con.conrelid = 'public.flashcards'::regclass
    and con.contype = 'p'
  group by con.conname;

  if current_pk_name is not null and current_pk_columns <> array['user_id', 'id'] then
    execute format('alter table public.flashcards drop constraint %I', current_pk_name);
    current_pk_name := null;
  end if;

  if current_pk_name is null then
    alter table public.flashcards
      add constraint flashcards_pkey primary key (user_id, id);
  end if;
end
$$;;
