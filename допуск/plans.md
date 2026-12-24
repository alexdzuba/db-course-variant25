# Планы выполнения запросов

Для каждого запроса я оставил вывод одного запуска. У MySQL в табличном EXPLAIN я записал непустые поля одной строкой. Время в планах указано в миллисекундах.

[Вернуться к разбору заданий](README.md)

## PostgreSQL 17.12

[Открыть SQL-файл](postgresql.sql)

### До создания индекса

EXPLAIN

```text
Seq Scan on orders  (cost=0.00..2565.00 rows=58 width=17)
  Filter: ((created_at > '2024-01-01'::date) AND (user_id = 5))
```

EXPLAIN ANALYZE

```text
Seq Scan on orders  (cost=0.00..2565.00 rows=58 width=17) (actual time=2.433..5.242 rows=58 loops=1)
  Filter: ((created_at > '2024-01-01'::date) AND (user_id = 5))
  Rows Removed by Filter: 119942
  Buffers: shared hit=765
Planning Time: 0.032 ms
Execution Time: 5.254 ms
```

### После создания индекса

EXPLAIN

```text
Bitmap Heap Scan on orders  (cost=5.02..187.23 rows=59 width=17)
  Recheck Cond: ((user_id = 5) AND (created_at > '2024-01-01'::date))
  ->  Bitmap Index Scan on idx_orders_user_date  (cost=0.00..5.01 rows=59 width=0)
        Index Cond: ((user_id = 5) AND (created_at > '2024-01-01'::date))
```

EXPLAIN ANALYZE

```text
Bitmap Heap Scan on orders  (cost=5.02..187.23 rows=59 width=17) (actual time=0.050..0.088 rows=58 loops=1)
  Recheck Cond: ((user_id = 5) AND (created_at > '2024-01-01'::date))
  Heap Blocks: exact=58
  Buffers: shared hit=58 read=3
  ->  Bitmap Index Scan on idx_orders_user_date  (cost=0.00..5.01 rows=59 width=0) (actual time=0.040..0.040 rows=58 loops=1)
        Index Cond: ((user_id = 5) AND (created_at > '2024-01-01'::date))
        Buffers: shared read=3
Planning Time: 0.039 ms
Execution Time: 0.103 ms
```

### Страница с OFFSET

EXPLAIN ANALYZE

```text
Limit  (cost=3240.29..3240.62 rows=10 width=17) (actual time=9.348..9.351 rows=10 loops=1)
  Buffers: shared hit=913
  ->  Index Scan using orders_pkey on orders  (cost=0.29..3888.29 rows=120000 width=17) (actual time=0.006..7.043 rows=100010 loops=1)
        Buffers: shared hit=913
Planning Time: 0.030 ms
Execution Time: 9.360 ms
```

### Страница по последнему id

EXPLAIN ANALYZE

```text
Limit  (cost=0.29..0.64 rows=10 width=17) (actual time=0.007..0.009 rows=10 loops=1)
  Buffers: shared hit=4
  ->  Index Scan using orders_pkey on orders  (cost=0.29..698.14 rows=19877 width=17) (actual time=0.006..0.007 rows=10 loops=1)
        Index Cond: (id > 200000)
        Buffers: shared hit=4
Planning:
  Buffers: shared hit=3
Planning Time: 0.070 ms
Execution Time: 0.015 ms
```

## MySQL 8.4.10, InnoDB

[Открыть SQL-файл](mysql.sql)

### До создания индекса

EXPLAIN

```text
id=1 select_type=SIMPLE table=orders type=ALL rows=120120 filtered=3.33 Extra=Using where
```

EXPLAIN ANALYZE

```text
-> Filter: ((orders.user_id = 5) and (orders.created_at > DATE'2024-01-01'))  (cost=12084 rows=4004) (actual time=9.07..16.5 rows=58 loops=1)
    -> Table scan on orders  (cost=12084 rows=120120) (actual time=0.418..12.6 rows=120000 loops=1)
```

### После создания индекса

EXPLAIN

```text
id=1 select_type=SIMPLE table=orders type=range possible_keys=idx_orders_user_date key=idx_orders_user_date key_len=7 rows=58 filtered=100.0 Extra=Using index condition
```

EXPLAIN ANALYZE

```text
-> Index range scan on orders using idx_orders_user_date over (user_id = 5 AND '2024-01-01' < created_at), with index condition: ((orders.user_id = 5) and (orders.created_at > DATE'2024-01-01'))  (cost=26.4 rows=58) (actual time=0.0952..0.0994 rows=58 loops=1)
```

### Страница с OFFSET

EXPLAIN ANALYZE

```text
-> Limit/Offset: 10/100000 row(s)  (cost=8387 rows=10) (actual time=11.4..11.4 rows=10 loops=1)
    -> Index scan on orders using PRIMARY  (cost=8387 rows=100010) (actual time=0.421..9.44 rows=100010 loops=1)
```

### Страница по последнему id

EXPLAIN ANALYZE

```text
-> Limit: 10 row(s)  (cost=8044 rows=10) (actual time=0.239..0.24 rows=10 loops=1)
    -> Filter: (orders.id > 200000)  (cost=8044 rows=40162) (actual time=0.238..0.239 rows=10 loops=1)
        -> Index range scan on orders using PRIMARY over (200000 < id)  (cost=8044 rows=40162) (actual time=0.237..0.237 rows=10 loops=1)
```
