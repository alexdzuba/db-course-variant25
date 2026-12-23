-- Исходная строка Excel и исполняемый пример декомпозиции.
-- Временные таблицы исчезают после демонстрации. Рабочая схема в задании 2.
begin;
create temp table excel as select 'Ликия' as tour,'Турция' as country,'Luma' as hotel,
 'Анна' as client,'+70000000001' as phone,date '2027-06-10' as departure,
 date '2027-06-17' as arrival,120000 as total,'Анна,Илья' as tourists,'P101,P102' as documents;
-- 1НФ. Для примера списки синхронны, по одному паспорту на туриста.
create temp table nf1 as
select 101 as booking_id,tour,country,hotel,client,phone,departure,arrival,total,
 person,passport from excel cross join lateral
 unnest(string_to_array(tourists,','),string_to_array(documents,',')) t(person,passport);
alter table nf1 add primary key(booking_id,passport);
-- 2НФ. Убираем зависимости от части составного ключа.
create temp table contracts as select distinct booking_id,tour,country,hotel,client,phone,departure,arrival,total from nf1;
create temp table people as select distinct passport,person from nf1;
create temp table members as select booking_id,passport from nf1;
-- 3НФ и НФБК. В мини-примере названия уникальны, телефон определяет клиента.
create temp table hotels as select distinct hotel,country from contracts;
create temp table packages as select distinct tour,hotel,departure,arrival from contracts;
create temp table buyers as select distinct phone,client from contracts;
create temp table orders as select booking_id,tour,phone,total from contracts;
alter table hotels add primary key(hotel);
alter table packages add primary key(tour);
alter table packages add foreign key(hotel) references hotels;
alter table buyers add primary key(phone);
alter table orders add primary key(booking_id);
alter table orders add foreign key(tour) references packages;
alter table orders add foreign key(phone) references buyers;
alter table people add primary key(passport);
alter table members add primary key(booking_id,passport);
alter table members add foreign key(booking_id) references orders;
alter table members add foreign key(passport) references people;
-- Восстанавливаем обе строки без потерь.
select * from orders join buyers using(phone) join packages using(tour)
 join hotels using(hotel) join members using(booking_id) join people using(passport);
rollback;
