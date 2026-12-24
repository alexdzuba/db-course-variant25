-- Оптимизация запросов. MySQL 8.4 (InnoDB)
-- Запускаю один раз в отдельной пустой базе. Для сравнения смотрю результаты по блокам.

-- Подготовка. Сначала есть только первичный ключ.
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at DATE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL
) ENGINE=InnoDB;

-- Номера заказов идут через один, чтобы номер строки отличался от id.
-- 120 дней по 1000 заказов. Для каждой пары дня и клиента получается одна строка.
INSERT INTO orders (id, user_id, created_at, amount)
WITH RECURSIVE
days_list (d) AS (
    SELECT 0 UNION ALL SELECT d + 1 FROM days_list WHERE d < 119
),
clients (u) AS (
    SELECT 1 UNION ALL SELECT u + 1 FROM clients WHERE u < 1000
)
SELECT 2 * (d * 1000 + u), u,
       DATE_ADD('2023-11-01', INTERVAL d DAY),
       100 + (d * 1000 + u) % 900
FROM days_list CROSS JOIN clients
ORDER BY d, u;

ANALYZE TABLE orders;
SELECT COUNT(*) AS total_orders FROM orders;

-- Задания 1 и 2. Сохраняю первый план до создания составного индекса.
EXPLAIN FORMAT=TRADITIONAL
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

-- Ищу заказы одного клиента, затем внутри них отбираю даты.
CREATE INDEX idx_orders_user_date ON orders (user_id, created_at);
ANALYZE TABLE orders;

-- Тот же запрос с индексом.
EXPLAIN FORMAT=TRADITIONAL
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

SELECT COUNT(*) AS found_orders
FROM orders
WHERE user_id = 5 AND created_at > '2024-01-01';

-- Задание 3. Вариант со смещением.
EXPLAIN ANALYZE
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
EXPLAIN ANALYZE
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
