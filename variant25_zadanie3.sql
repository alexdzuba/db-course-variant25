begin;
set local search_path=travel,pg_catalog;
-- Атомарное приращение блокирует строку заявки. CHECK запрещает переплату.
create function apply_payment() returns trigger language plpgsql as $$
declare b int; d numeric;
begin
 if tg_op='UPDATE' and (new.booking_id<>old.booking_id or new.id<>old.id) then
  raise exception 'Нельзя менять идентификаторы платежа';
 end if;
 b:=coalesce(new.booking_id,old.booking_id);
 d:=coalesce(new.amount,0)-coalesce(old.amount,0);
 update travel.booking set paid=paid+d where id=b;
 insert into travel.payment_log(booking_id,payment_id,operation,delta)
 values(b,coalesce(new.id,old.id),tg_op,d);
 return null;
end $$;
create trigger balance after insert or update or delete on payment
 for each row execute function apply_payment();
-- Одна строка на заявку до агрегации. Суммы не умножаются на число туристов.
create view sales as
 select c.name as country,h.city,h.name as hotel,count(*) as bookings,sum(b.total) as revenue
 from booking b join tour t on t.id=b.tour_id join hotel h on h.id=t.hotel_id
 join country c on c.id=h.country_id where b.status='подтверждено'
 group by c.name,h.city,h.name;
create view country_sales as select country,sum(bookings) as bookings,sum(revenue) as revenue from sales group by country;
create view agent_documents as select t.name,d.kind,d.number,d.expires from tourist t join document d on t.id=d.tourist_id;
create view manager_documents as select tourist_id,kind,expires from document;
do $$ begin
 if not exists(select from pg_roles where rolname='v25_agent') then create role v25_agent nologin; end if;
 if not exists(select from pg_roles where rolname='v25_manager') then create role v25_manager nologin; end if;
end $$;
revoke all on schema travel from public;
revoke all on all tables in schema travel from public;
grant usage on schema travel to v25_agent,v25_manager;
grant select on agent_documents to v25_agent;
grant select on manager_documents,sales,country_sales to v25_manager;
commit;
