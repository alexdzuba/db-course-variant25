-- Каждое изменение добавляет новую версию. Начальная цена известна только с момента переноса.
begin;
set local search_path=travel,pg_catalog;
lock table tour in access exclusive mode;
alter table tour rename column price to current_price;
create table price_history(
 version bigint generated always as identity primary key, tour_id int not null references tour,
 price numeric(12,2) not null check(price>0 and price<'NaN'),
 valid_from timestamptz not null default clock_timestamp());
create index price_lookup on price_history(tour_id,valid_from desc,version desc);
insert into price_history(tour_id,price) select id,current_price from tour;
create function record_price() returns trigger language plpgsql as $$
begin
 if tg_op='INSERT' or new.current_price is distinct from old.current_price then
  insert into travel.price_history(tour_id,price) values(new.id,new.current_price);
 end if;
 return null;
end $$;
create trigger prices after insert or update of current_price on tour for each row execute function record_price();
create view price_periods as select *,lead(valid_from) over(partition by tour_id order by valid_from,version) as valid_to from price_history;
commit;
