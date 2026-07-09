create table if not exists public.squeezify_global_stats (
  id boolean primary key default true,
  total_users bigint not null default 0,
  total_images_processed bigint not null default 0,
  total_batches_processed bigint not null default 0,
  updated_at timestamptz not null default now(),
  constraint squeezify_global_stats_single_row check (id)
);

alter table public.squeezify_global_stats enable row level security;

insert into public.squeezify_global_stats (id)
values (true)
on conflict (id) do nothing;

create or replace function public.squeezify_register_install()
returns public.squeezify_global_stats
language sql
security definer
set search_path = public
as $$
  update public.squeezify_global_stats
  set
    total_users = total_users + 1,
    updated_at = now()
  where id = true
  returning *;
$$;

create or replace function public.squeezify_record_batch(image_count integer)
returns public.squeezify_global_stats
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_stats public.squeezify_global_stats;
begin
  if image_count < 1 or image_count > 50 then
    raise exception 'image_count must be between 1 and 50';
  end if;

  update public.squeezify_global_stats
  set
    total_images_processed = total_images_processed + image_count,
    total_batches_processed = total_batches_processed + 1,
    updated_at = now()
  where id = true
  returning * into updated_stats;

  return updated_stats;
end;
$$;
