-- Alfred v3.0 : rappels à l'heure, même quand l'application est fermée.
-- À exécuter une fois dans Supabase > SQL Editor (peut être relancé sans risque).
-- Le serveur ne garde que : l'heure, l'adresse de notification du téléphone et un laissez-passer signé par le téléphone
-- pour cette heure-là. Jamais le texte des rappels.

create extension if not exists http with schema extensions;
create extension if not exists pg_cron;

create table if not exists public.alf_rappels (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  tel text not null check (length(tel) <= 40),
  at timestamptz not null,
  -- seulement les services de notification des navigateurs : ce serveur n'appelle aucune autre adresse
  url text not null check (length(url) <= 1000 and url ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)/[!-~]+$'),
  jwt text not null check (length(jwt) <= 1000 and jwt ~ '^[A-Za-z0-9_.-]+$'),
  pub text not null check (length(pub) <= 200 and pub ~ '^[A-Za-z0-9_-]+$'),
  essais int not null default 0,
  err int,
  primary key (owner, tel, at)
);
create index if not exists alf_rappels_at on public.alf_rappels (at);
alter table public.alf_rappels enable row level security;
drop policy if exists "alf rappels ses lignes" on public.alf_rappels;
create policy "alf rappels ses lignes" on public.alf_rappels for all to authenticated
using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
revoke all on public.alf_rappels from anon;
grant select, insert, update, delete on public.alf_rappels to authenticated;

-- Chaque minute : sonne ce qui est arrivé à l'heure. Notification vide : le téléphone sait lui-même quoi afficher.
create or replace function public.alf_sonner() returns void
language plpgsql security invoker set search_path = '' as $$
declare r record; s int;
begin
  if not exists (select 1 from public.alf_rappels where at <= now()) then return; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '4000');
  for r in select * from public.alf_rappels where at <= now() and at > now() - interval '11 hours' and essais < 30
           order by essais, at limit 10 for update skip locked loop
    begin
      select h.status into s from extensions.http((
        'POST', r.url,
        array[('Authorization', 'vapid t=' || r.jwt || ', k=' || r.pub)::extensions.http_header,
              ('TTL', '43200')::extensions.http_header, ('Urgency', 'high')::extensions.http_header],
        'text/plain', '')::extensions.http_request) h;
    exception when others then s := 0;
    end;
    if s between 200 and 299 then
      delete from public.alf_rappels where owner = r.owner and tel = r.tel and at = r.at;
    else -- 404 / 410 : cette adresse n'existe plus, inutile d'insister (Alfred en refait une à la prochaine ouverture)
      update public.alf_rappels set err = s, essais = case when s in (404, 410) then 99 else essais + 1 end
      where owner = r.owner and tel = r.tel and at = r.at;
    end if;
  end loop;
  delete from public.alf_rappels where at < now() - interval '7 days';
end $$;
revoke all on function public.alf_sonner() from public, anon, authenticated;

select cron.schedule('alfred-rappels', '* * * * *', 'select public.alf_sonner()');
select cron.schedule('alfred-menage', '17 3 * * *', 'delete from cron.job_run_details where end_time < now() - interval ''2 days''');
notify pgrst, 'reload schema';
select 'OK : rappels à l''heure prêts' as alfred;
