-- Compares finished daily missions. Visitors cannot read or write any table: they can only call
-- log_flight, which checks what it gets, counts every browser once a day and returns totals.

create table public.flights (
  day integer not null,
  crew uuid not null,
  score smallint not null,
  primary key (day, crew)
);
comment on table public.flights is 'Which browsers finished which day. Only there to count nobody twice; deleted after 30 days.';

create table public.scores (
  day integer not null,
  score smallint not null,
  crews integer not null default 0,
  primary key (day, score)
);
comment on table public.scores is 'How many crews ended a day with each score.';

create table public.picks (
  day integer not null,
  round smallint not null,
  answer text not null,
  crews integer not null default 0,
  primary key (day, round, answer)
);
comment on table public.picks is 'How many crews gave each answer.';

alter table public.flights enable row level security;
alter table public.scores enable row level security;
alter table public.picks enable row level security;
revoke all on public.flights, public.scores, public.picks from anon, authenticated;

create function public.log_flight(p_day integer, p_crew uuid, p_points integer[], p_answers text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today constant integer := floor(extract(epoch from now()) / 86400);
  v_score integer := 0;
  v_players integer;
  v_lower integer;
  v_histogram integer[];
  v_picks integer[] := '{}';
  v_crews integer;
begin
  -- Yesterday is fine too, for who started just before midnight.
  if p_crew is null or p_day is null or p_day not between v_today - 1 and v_today then
    raise exception 'This mission is not open' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_points), 0) <> 7 or coalesce(cardinality(p_answers), 0) <> 7 then
    raise exception 'A mission has seven rounds' using errcode = '22023';
  end if;
  for i in 1..7 loop
    if p_points[i] is null or p_points[i] not in (0, 10, 15, 30, 60, 85, 100)
      or p_answers[i] is null or p_answers[i] !~ '^[a-z0-9]{0,80}$'
      or (p_points[i] = 0) <> (p_answers[i] = '') then
      raise exception 'Round % is not valid', i using errcode = '22023';
    end if;
    v_score := v_score + p_points[i];
  end loop;

  insert into public.flights (day, crew, score) values (p_day, p_crew, v_score) on conflict do nothing;
  if found then
    insert into public.scores as s (day, score, crews) values (p_day, v_score, 1)
      on conflict (day, score) do update set crews = s.crews + 1;
    for i in 1..7 loop
      continue when p_answers[i] = '';
      update public.picks set crews = crews + 1 where day = p_day and round = i and answer = p_answers[i];
      -- No question has this many answers, so a full list means that somebody is making them up.
      if not found and (select count(*) from public.picks where day = p_day and round = i) < 1200 then
        insert into public.picks as p (day, round, answer, crews) values (p_day, i, p_answers[i], 1)
          on conflict (day, round, answer) do update set crews = p.crews + 1;
      end if;
    end loop;
    delete from public.flights where day < v_today - 30;
  end if;

  select coalesce(sum(crews), 0), coalesce(sum(crews) filter (where score < v_score), 0)
    into v_players, v_lower from public.scores where day = p_day;
  select array_agg(coalesce(total, 0) order by bucket) into v_histogram
    from generate_series(0, 14) as bucket
    left join (select score / 50 as part, sum(crews)::integer as total from public.scores where day = p_day group by 1) as parts
      on parts.part = bucket;
  for i in 1..7 loop
    select crews into v_crews from public.picks where day = p_day and round = i and answer = p_answers[i];
    v_picks := v_picks || greatest(0, coalesce(v_crews, 1) - 1);
  end loop;

  return jsonb_build_object(
    'players', v_players,
    'better', case when v_players > 1 then round(100.0 * v_lower / (v_players - 1)) end,
    'histogram', to_jsonb(v_histogram),
    'picks', to_jsonb(v_picks)
  );
end;
$$;

revoke all on function public.log_flight(integer, uuid, integer[], text[]) from public, authenticated;
grant execute on function public.log_flight(integer, uuid, integer[], text[]) to anon;
