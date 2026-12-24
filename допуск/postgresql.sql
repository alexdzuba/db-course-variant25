-- Оптимизация запросов. PostgreSQL 17
-- Запускаю один раз в отдельной пустой базе. Для сравнения смотрю результаты по блокам.

-- Подготовка. Сначала есть только первичный ключ.
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at DATE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL
);

-- Номера заказов идут через один, чтобы номер строки отличался от id.
INSERT INTO orders (id, user_id, created_at, amount)
SELECT 2 * n, (n - 1) % 1000 + 1,
       DATE '2023-11-01' + (n - 1) / 1000,
       100 + n % 900
FROM generate_series(1, 120000) AS t(n);

ANALYZE orders;
SELECT COUNT(*) AS total_orders FROM orders;

-- Задания 1 и 2. Сохраняю первый план до создания составного индекса.
EXPLAIN
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

-- Ищу заказы одного клиента, затем внутри них отбираю даты.
CREATE INDEX idx_orders_user_date ON orders (user_id, created_at);
ANALYZE orders;

-- Тот же запрос с индексом.
EXPLAIN
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

SELECT COUNT(*) AS found_orders
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

-- Задание 3. Вариант со смещением.
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM orders
ORDER BY id
LIMIT 10 OFFSET 100000;

SELECT *
FROM orders
ORDER BY id
LIMIT 10 OFFSET 100000;

-- Только для проверки узнаю последний id предыдущей страницы.
-- В приложении он уже есть в последней строке предыдущего ответа.
SELECT id FROM orders ORDER BY id LIMIT 1 OFFSET 99999;

-- Вариант с курсором. В этом примере last_id равен 200000.
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM orders
WHERE id > 200000
ORDER BY id
LIMIT 10;

SELECT *
FROM orders
WHERE id > 200000
ORDER BY id
LIMIT 10;
