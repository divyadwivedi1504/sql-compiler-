// Practice challenges. The user's query result is compared with the solution's result.
module.exports = [
  {
    id: 'c1', title: 'Hello, Employees', difficulty: 'Easy', points: 10,
    prompt: 'Return the name and email of every employee.',
    hint: 'Use SELECT with two column names FROM employees.',
    solution: 'SELECT name, email FROM employees;', ordered: false,
  },
  {
    id: 'c2', title: 'Big Earners', difficulty: 'Easy', points: 10,
    prompt: 'List the name and salary of employees earning more than 100000, highest salary first.',
    hint: 'WHERE salary > 100000 ... ORDER BY salary DESC',
    solution: 'SELECT name, salary FROM employees WHERE salary > 100000 ORDER BY salary DESC;', ordered: true,
  },
  {
    id: 'c3', title: 'Indian Customers', difficulty: 'Easy', points: 10,
    prompt: 'Count how many customers are from India. Return a single column named total.',
    hint: "COUNT(*) AS total ... WHERE country = 'India'",
    solution: "SELECT COUNT(*) AS total FROM customers WHERE country = 'India';", ordered: false,
  },
  {
    id: 'c4', title: 'Who Works Where', difficulty: 'Medium', points: 20,
    prompt: 'Show each employee name with their department name (columns: name, department).',
    hint: 'JOIN departments ON employees.department_id = departments.id',
    solution: 'SELECT e.name, d.name AS department FROM employees e JOIN departments d ON d.id = e.department_id;', ordered: false,
  },
  {
    id: 'c5', title: 'Department Payroll', difficulty: 'Medium', points: 20,
    prompt: 'For each department name, return the total salary as total_salary. Sort by total_salary descending.',
    hint: 'GROUP BY department and use SUM(salary).',
    solution: 'SELECT d.name, SUM(e.salary) AS total_salary FROM employees e JOIN departments d ON d.id = e.department_id GROUP BY d.name ORDER BY total_salary DESC;', ordered: true,
  },
  {
    id: 'c6', title: 'Never Ordered', difficulty: 'Medium', points: 25,
    prompt: 'Find the names of customers who have never placed an order.',
    hint: 'LEFT JOIN orders and check for NULL, or use NOT IN.',
    solution: 'SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);', ordered: false,
  },
  {
    id: 'c7', title: 'Best Seller', difficulty: 'Hard', points: 35,
    prompt: 'Return the product name and total quantity sold (as total_qty) for the single best-selling product.',
    hint: 'SUM(quantity) grouped by product, ORDER BY ... LIMIT 1',
    solution: 'SELECT p.name, SUM(oi.quantity) AS total_qty FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id ORDER BY total_qty DESC LIMIT 1;', ordered: true,
  },
  {
    id: 'c8', title: 'Top of the Team', difficulty: 'Hard', points: 40,
    prompt: 'For each department_id, return the name and salary of the highest-paid employee (columns: department_id, name, salary).',
    hint: 'Try a window function: RANK() OVER (PARTITION BY department_id ORDER BY salary DESC).',
    solution: 'SELECT department_id, name, salary FROM (SELECT department_id, name, salary, RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) r FROM employees) WHERE r = 1;', ordered: false,
  },
];
