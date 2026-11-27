// Sample database loaded into every new playground session
const SEED_SQL = `
CREATE TABLE departments (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT
);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  department_id INTEGER REFERENCES departments(id),
  salary INTEGER,
  hire_date TEXT,
  manager_id INTEGER
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  country TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  price REAL,
  stock INTEGER
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  order_date TEXT,
  status TEXT
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER
);

INSERT INTO departments VALUES
 (1,'Engineering','Bengaluru'),(2,'Marketing','Mumbai'),(3,'Sales','Delhi'),
 (4,'HR','Pune'),(5,'Finance','Hyderabad');

INSERT INTO employees VALUES
 (1,'Aarav Sharma','aarav@forge.io',1,145000,'2019-03-15',NULL),
 (2,'Priya Patel','priya@forge.io',1,120000,'2020-07-01',1),
 (3,'Rohan Gupta','rohan@forge.io',1,98000,'2021-11-20',1),
 (4,'Ananya Iyer','ananya@forge.io',2,88000,'2020-01-10',NULL),
 (5,'Vikram Singh','vikram@forge.io',2,72000,'2022-05-18',4),
 (6,'Sneha Reddy','sneha@forge.io',3,91000,'2018-09-03',NULL),
 (7,'Karan Mehta','karan@forge.io',3,67000,'2023-02-14',6),
 (8,'Isha Nair','isha@forge.io',3,69000,'2022-08-22',6),
 (9,'Arjun Rao','arjun@forge.io',4,61000,'2021-04-30',NULL),
 (10,'Meera Joshi','meera@forge.io',5,112000,'2019-12-01',NULL),
 (11,'Dev Malhotra','dev@forge.io',1,105000,'2021-06-07',2),
 (12,'Kavya Menon','kavya@forge.io',5,79000,'2023-09-11',10);

INSERT INTO customers VALUES
 (1,'Riya Kapoor','Mumbai','India'),(2,'John Carter','New York','USA'),
 (3,'Aditya Verma','Delhi','India'),(4,'Emma Wilson','London','UK'),
 (5,'Sara Khan','Bengaluru','India'),(6,'Lucas Martin','Paris','France'),
 (7,'Neha Bose','Kolkata','India'),(8,'Oliver Brown','Sydney','Australia');

INSERT INTO products VALUES
 (1,'Mechanical Keyboard','Electronics',4999,40),(2,'Wireless Mouse','Electronics',1299,120),
 (3,'27" Monitor','Electronics',18999,15),(4,'Office Chair','Furniture',8999,25),
 (5,'Standing Desk','Furniture',24999,8),(6,'Coffee Mug','Kitchen',399,300),
 (7,'Notebook Pack','Stationery',249,500),(8,'Desk Lamp','Furniture',1799,60),
 (9,'USB-C Hub','Electronics',2499,75),(10,'Water Bottle','Kitchen',699,200);

INSERT INTO orders VALUES
 (1,1,'2026-01-05','delivered'),(2,2,'2026-01-12','delivered'),(3,3,'2026-02-03','shipped'),
 (4,1,'2026-02-18','delivered'),(5,4,'2026-03-01','cancelled'),(6,5,'2026-03-09','delivered'),
 (7,6,'2026-03-22','pending'),(8,3,'2026-04-02','delivered'),(9,7,'2026-04-15','shipped'),
 (10,2,'2026-04-28','delivered');

INSERT INTO order_items VALUES
 (1,1,1,1),(2,1,2,2),(3,2,3,1),(4,3,4,1),(5,3,6,4),(6,4,9,2),(7,5,5,1),
 (8,6,7,10),(9,6,10,3),(10,7,8,2),(11,8,1,1),(12,8,3,2),(13,9,6,6),(14,10,2,1),(15,10,9,1);
`;

const TEMPLATES = [
  { name: 'Select all', icon: '📋', sql: 'SELECT * FROM employees;' },
  { name: 'Filter & sort', icon: '🔍', sql: 'SELECT name, salary\nFROM employees\nWHERE salary > 90000\nORDER BY salary DESC;' },
  { name: 'Join tables', icon: '🔗', sql: 'SELECT e.name, d.name AS department, d.location\nFROM employees e\nJOIN departments d ON e.department_id = d.id;' },
  { name: 'Group & aggregate', icon: '📊', sql: 'SELECT d.name AS department,\n       COUNT(*) AS headcount,\n       ROUND(AVG(e.salary)) AS avg_salary\nFROM employees e\nJOIN departments d ON d.id = e.department_id\nGROUP BY d.name\nORDER BY avg_salary DESC;' },
  { name: 'Subquery', icon: '🧩', sql: 'SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);' },
  { name: 'Window function', icon: '🪟', sql: 'SELECT name, department_id, salary,\n       RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank\nFROM employees;' },
  { name: 'CTE', icon: '🌀', sql: 'WITH order_totals AS (\n  SELECT o.id, c.name AS customer,\n         SUM(p.price * oi.quantity) AS total\n  FROM orders o\n  JOIN customers c ON c.id = o.customer_id\n  JOIN order_items oi ON oi.order_id = o.id\n  JOIN products p ON p.id = oi.product_id\n  GROUP BY o.id\n)\nSELECT * FROM order_totals ORDER BY total DESC;' },
  { name: 'Create table', icon: '🛠️', sql: "CREATE TABLE students (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  marks INTEGER\n);\n\nINSERT INTO students (name, marks) VALUES\n ('Asha', 92), ('Ravi', 78), ('Zoya', 85);\n\nSELECT * FROM students;" },
];

module.exports = { SEED_SQL, TEMPLATES };
