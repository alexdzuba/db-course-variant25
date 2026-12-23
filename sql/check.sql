begin;
set local search_path=travel,pg_catalog;
do $$ begin
 assert (select count(*)=17 from information_schema.tables where table_schema='travel' and table_type='BASE TABLE');
 assert (select count(*)=3 from price_history);
 assert (select status='подтверждено' from booking where id=101);
 assert (select status='ожидает оплаты' from booking where id=104);
 assert (select sum(revenue)=360000 and sum(bookings)=3 from sales);
 assert (select revenue=210000 from country_sales where country='Турция');
 delete from payment where id=2;
 assert (select paid=40000 and status='ожидает оплаты' from booking where id=101);
 insert into payment values(2,101,80000);
 update payment set amount=79000 where id=2;
 assert (select paid=119000 from booking where id=101);
 assert (select sum(delta)=119000 from payment_log where booking_id=101);
 begin
  insert into payment values(6,101,1001);
  raise exception 'Допущена переплата';
 exception when check_violation then null; end;
 begin
  insert into insurance values('bad',101,3,'Demo');
  raise exception 'Посторонний турист';
 exception when foreign_key_violation then null; end;
 update tour set current_price=135000 where id=1;
 update tour set current_price=135000 where id=1;
 assert (select count(*)=2 and count(valid_to)=1 from price_periods where tour_id=1);
 assert (select total=120000 from booking where id=101);
end $$;
set local role v25_manager;
select * from manager_documents;
do $$ begin
 begin perform * from travel.document; raise exception 'Доступ к документам';
 exception when insufficient_privilege then null; end;
 begin perform * from travel.agent_documents; raise exception 'Доступ к номерам';
 exception when insufficient_privilege then null; end;
end $$;
set local role v25_agent;
do $$ begin assert exists(select from travel.agent_documents where number='P101'); end $$;
reset role;
rollback;
select 'OK' as result;
