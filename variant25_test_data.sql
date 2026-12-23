begin;
set local search_path=travel,pg_catalog;
insert into country values(1,'Турция'),(2,'Египет');
insert into hotel values(1,1,'Luma','Анталья'),(2,1,'Mavi','Бодрум'),(3,2,'Nile','Хургада');
insert into carrier values(1,'Sky Demo'),(2,'Air Demo');
insert into tour values
 (1,'Ликия',1,1,'2027-06-10','2027-06-17',120000),
 (2,'Эгейское море',2,2,'2027-07-04','2027-07-10',90000),
 (3,'Красное море',3,1,'2027-05-01','2027-05-10',150000);
insert into client values(1,'Анна','+70000000001'),(2,'Олег','+70000000002');
insert into tourist values(1,'Анна','1990-04-04'),(2,'Илья','2015-03-15'),(3,'Олег','1987-06-28');
insert into document values(1,1,'passport','P101','2031-02-01'),(2,2,'passport','P102','2030-10-10'),
 (3,3,'passport','P103','2032-04-15'),(4,3,'visa','V201','2028-07-02');
insert into employee values(1,'Мария','agent'),(2,'Игорь','manager');
insert into booking(id,client_id,employee_id,tour_id,total) values
 (101,1,1,1,120000),(102,2,1,2,90000),(103,2,1,3,150000),(104,1,1,2,90000);
insert into participant values(101,1,'сама'),(101,2,'сын'),(102,3,'сам'),(103,3,'сам'),(104,1,'сама');
insert into insurance values('DEMO-1',101,2,'Полис Демо');
insert into partner values(1,'Вояж');
insert into commission values(101,1,6000);
insert into payment values(1,101,40000),(2,101,80000),(3,102,90000),(4,103,150000),(5,104,10000);
insert into review values(101,5,'Агент помог с документами.');
commit;
