begin;
create schema travel;
set local search_path=travel,pg_catalog;
create table country(id int primary key, name text unique not null);
create table hotel(id int primary key, country_id int not null references country, name text not null, city text not null, unique(country_id,city,name));
create table carrier(id int primary key, name text unique not null);
create table tour(
 id int primary key, title text not null, hotel_id int not null references hotel,
 carrier_id int not null references carrier, departure date not null, arrival date not null,
 price numeric(12,2) not null check(price>0 and price<'NaN'), check(arrival>departure));
create index tour_search on tour(hotel_id,departure);
create table client(id int primary key, name text not null, phone text not null check(phone ~ '^[+][0-9]{10,15}$'));
create index client_phone on client(phone);
create table tourist(id int primary key, name text not null, born date not null);
create table document(id int primary key, tourist_id int not null references tourist,
 kind text not null check(kind in ('passport','visa')), number text not null,
 expires date not null, unique(kind,number));
create index person_docs on document(tourist_id);
create table employee(id int primary key, name text not null, job text not null check(job in ('agent','manager')));
create table booking(
 id int primary key, client_id int not null references client, employee_id int not null references employee,
 tour_id int not null references tour, total numeric(12,2) not null check(total>0 and total<'NaN'),
 paid numeric(12,2) not null default 0 check(paid between 0 and total),
 status text generated always as (case when paid=total then 'подтверждено' else 'ожидает оплаты' end) stored);
create index client_bookings on booking(client_id);
create index tour_bookings on booking(tour_id);
create table participant(booking_id int references booking, tourist_id int references tourist,
 relation text not null, primary key(booking_id,tourist_id));
create index trips_by_person on participant(tourist_id);
create table payment(id int primary key, booking_id int not null references booking,
 amount numeric(12,2) not null check(amount>0 and amount<'NaN'), received_at timestamptz not null default now());
create index payments_by_booking on payment(booking_id,received_at);
create table insurance(policy text primary key, booking_id int not null, tourist_id int not null,
 insurer text not null, foreign key(booking_id,tourist_id) references participant);
create table review(booking_id int primary key references booking, stars smallint not null check(stars between 1 and 5), body text);
create table partner(id int primary key, name text unique not null);
create table commission(booking_id int references booking, partner_id int references partner,
 amount numeric(12,2) not null check(amount>=0 and amount<'NaN'),primary key(booking_id,partner_id));
create table payment_log(id bigint generated always as identity primary key, booking_id int not null references booking,
 payment_id int not null, operation text not null, delta numeric(12,2) not null, actor text not null default session_user,
 logged_at timestamptz not null default clock_timestamp());
commit;
