import { DatabaseId, DatabaseSchema } from '../../types/sql';

export const companyHrSchema: DatabaseSchema = {
  id: 'company_hr',
  name: 'Corporate HR & Projects',
  description: 'Enterprise HR management database featuring departments, employees, salary history, and cross-functional projects.',
  icon: 'Building2',
  tables: [
    {
      name: 'departments',
      description: 'Business units within the organization',
      columns: [
        { name: 'dept_id', type: 'INTEGER', isPrimary: true, description: 'Department identifier' },
        { name: 'dept_name', type: 'TEXT', description: 'Department name' },
        { name: 'location', type: 'TEXT', description: 'Office location city' },
        { name: 'budget', type: 'REAL', description: 'Annual department budget in USD' },
      ],
      sampleDataPreview: [
        { dept_id: 1, dept_name: 'Engineering', location: 'San Francisco', budget: 1200000 },
        { dept_id: 2, dept_name: 'Sales', location: 'New York', budget: 850000 },
        { dept_id: 3, dept_name: 'Marketing', location: 'Chicago', budget: 450000 },
        { dept_id: 4, dept_name: 'Human Resources', location: 'Austin', budget: 300000 },
        { dept_id: 5, dept_name: 'Finance', location: 'New York', budget: 600000 },
        { dept_id: 6, dept_name: 'Legal', location: 'San Francisco', budget: 400000 },
        { dept_id: 7, dept_name: 'Procurement', location: 'Chicago', budget: 250000 },
      ],
    },
    {
      name: 'employees',
      description: 'Employee details, department affiliations, and manager relations',
      columns: [
        { name: 'emp_id', type: 'INTEGER', isPrimary: true, description: 'Unique employee ID' },
        { name: 'first_name', type: 'TEXT', description: 'First name' },
        { name: 'last_name', type: 'TEXT', description: 'Last name' },
        { name: 'dept_id', type: 'INTEGER', isForeign: true, ref: 'departments.dept_id', description: 'Department reference' },
        { name: 'manager_id', type: 'INTEGER', isForeign: true, ref: 'employees.emp_id', description: 'Manager employee ID' },
        { name: 'hire_date', type: 'TEXT', description: 'Hire date (YYYY-MM-DD)' },
        { name: 'salary', type: 'REAL', description: 'Current base salary in USD' },
        { name: 'status', type: 'TEXT', description: 'Active or Inactive' },
      ],
      sampleDataPreview: [
        { emp_id: 101, first_name: 'Sarah', last_name: 'Connor', dept_id: 1, manager_id: null, hire_date: '2019-03-15', salary: 145000, status: 'Active' },
        { emp_id: 102, first_name: 'Michael', last_name: 'Scott', dept_id: 2, manager_id: null, hire_date: '2020-06-01', salary: 98000, status: 'Active' },
        { emp_id: 103, first_name: 'Jim', last_name: 'Halpert', dept_id: 2, manager_id: 102, hire_date: '2021-01-10', salary: 78000, status: 'Active' },
        { emp_id: 104, first_name: 'Pam', last_name: 'Beesly', dept_id: 4, manager_id: null, hire_date: '2021-02-14', salary: 62000, status: 'Active' },
        { emp_id: 105, first_name: 'Dwight', last_name: 'Schrute', dept_id: 2, manager_id: 102, hire_date: '2018-11-20', salary: 95000, status: 'Active' },
        { emp_id: 116, first_name: 'Carol', last_name: 'Scott', dept_id: 2, manager_id: 102, hire_date: '2023-01-05', salary: 72000, status: 'Active' },
      ],
    },
    {
      name: 'salaries',
      description: 'Historical compensation records with effective dates',
      columns: [
        { name: 'salary_id', type: 'INTEGER', isPrimary: true },
        { name: 'emp_id', type: 'INTEGER', isForeign: true, ref: 'employees.emp_id' },
        { name: 'amount', type: 'REAL', description: 'Salary amount' },
        { name: 'bonus', type: 'REAL', description: 'Annual performance bonus' },
        { name: 'effective_year', type: 'INTEGER', description: 'Tax year' },
      ],
      sampleDataPreview: [
        { salary_id: 1, emp_id: 101, amount: 130000, bonus: 15000, effective_year: 2022 },
        { salary_id: 2, emp_id: 101, amount: 145000, bonus: 20000, effective_year: 2023 },
        { salary_id: 3, emp_id: 102, amount: 90000, bonus: 8000, effective_year: 2022 },
        { salary_id: 4, emp_id: 102, amount: 98000, bonus: 10000, effective_year: 2023 },
      ],
    },
    {
      name: 'projects',
      description: 'Strategic company initiatives',
      columns: [
        { name: 'project_id', type: 'INTEGER', isPrimary: true },
        { name: 'project_name', type: 'TEXT' },
        { name: 'dept_id', type: 'INTEGER', isForeign: true, ref: 'departments.dept_id' },
        { name: 'budget', type: 'REAL' },
        { name: 'status', type: 'TEXT', description: 'Planning, In Progress, Completed' },
      ],
      sampleDataPreview: [
        { project_id: 1, project_name: 'Cloud Migration', dept_id: 1, budget: 350000, status: 'Completed' },
        { project_id: 2, project_name: 'CRM Redesign', dept_id: 2, budget: 120000, status: 'In Progress' },
        { project_id: 7, project_name: 'Cybersecurity Audit', dept_id: 6, budget: 95000, status: 'Planning' },
      ],
    },
    {
      name: 'employee_projects',
      description: 'Mapping between staff and project assignments',
      columns: [
        { name: 'emp_id', type: 'INTEGER', isForeign: true, ref: 'employees.emp_id' },
        { name: 'project_id', type: 'INTEGER', isForeign: true, ref: 'projects.project_id' },
        { name: 'hours_allocated', type: 'INTEGER', description: 'Weekly hours assigned' },
        { name: 'role', type: 'TEXT', description: 'Lead, Contributor, Advisor' },
      ],
      sampleDataPreview: [
        { emp_id: 101, project_id: 1, hours_allocated: 20, role: 'Lead' },
        { emp_id: 106, project_id: 1, hours_allocated: 35, role: 'Contributor' },
      ],
    },
  ],
  initSql: `CREATE TABLE departments (dept_id INTEGER PRIMARY KEY, dept_name TEXT NOT NULL, location TEXT NOT NULL, budget REAL NOT NULL);
    INSERT INTO departments VALUES
      (1, 'Engineering', 'San Francisco', 1200000), (2, 'Sales', 'New York', 850000),
      (3, 'Marketing', 'Chicago', 450000), (4, 'Human Resources', 'Austin', 300000),
      (5, 'Finance', 'New York', 600000), (6, 'Legal', 'San Francisco', 400000),
      (7, 'Procurement', 'Chicago', 250000);

    CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, dept_id INTEGER, manager_id INTEGER, hire_date TEXT NOT NULL, salary REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO employees VALUES
      (101, 'Sarah', 'Connor', 1, NULL, '2019-03-15', 145000, 'Active'),
      (102, 'Michael', 'Scott', 2, NULL, '2020-06-01', 98000, 'Active'),
      (103, 'Jim', 'Halpert', 2, 102, '2021-01-10', 78000, 'Active'),
      (104, 'Pam', 'Beesly', 4, NULL, '2021-02-14', 62000, 'Active'),
      (105, 'Dwight', 'Schrute', 2, 102, '2018-11-20', 95000, 'Active'),
      (106, 'Alan', 'Turing', 1, 101, '2022-04-05', 135000, 'Active'),
      (107, 'Ada', 'Lovelace', 1, 101, '2021-09-12', 140000, 'Active'),
      (108, 'Kevin', 'Malone', 5, NULL, '2019-08-01', 65000, 'Active'),
      (109, 'Oscar', 'Martinez', 5, 108, '2018-05-22', 82000, 'Active'),
      (110, 'Angela', 'Martin', 5, 108, '2017-04-18', 84000, 'Active'),
      (111, 'Ryan', 'Howard', 3, NULL, '2022-01-15', 55000, 'Inactive'),
      (112, 'Kelly', 'Kapoor', 3, 111, '2021-11-01', 58000, 'Active'),
      (113, 'Toby', 'Flenderson', 4, 104, '2016-10-10', 70000, 'Active'),
      (114, 'Stanley', 'Hudson', 2, 102, '2015-07-07', 88000, 'Active'),
      (115, 'Phyllis', 'Vance', 2, 102, '2017-09-09', 86000, 'Active'),
      (116, 'Carol', 'Scott', 2, 102, '2023-01-05', 72000, 'Active');

    CREATE TABLE salaries (salary_id INTEGER PRIMARY KEY, emp_id INTEGER NOT NULL, amount REAL NOT NULL, bonus REAL, effective_year INTEGER NOT NULL);
    INSERT INTO salaries VALUES
      (1, 101, 130000, 15000, 2022), (2, 101, 145000, 20000, 2023),
      (3, 102, 90000, 8000, 2022), (4, 102, 98000, 10000, 2023),
      (5, 103, 72000, 5000, 2022), (6, 103, 78000, 7000, 2023),
      (7, 105, 88000, 9000, 2022), (8, 105, 95000, 12000, 2023),
      (9, 106, 125000, 10000, 2022), (10, 106, 135000, 14000, 2023),
      (11, 107, 130000, 12000, 2022), (12, 107, 140000, 16000, 2023),
      (13, 108, 60000, 3000, 2022), (14, 108, 65000, 4000, 2023),
      (15, 109, 78000, 6000, 2022), (16, 109, 82000, 7500, 2023);

    CREATE TABLE projects (project_id INTEGER PRIMARY KEY, project_name TEXT NOT NULL, dept_id INTEGER NOT NULL, budget REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO projects VALUES
      (1, 'Cloud Migration', 1, 350000, 'Completed'), (2, 'CRM Redesign', 2, 120000, 'In Progress'),
      (3, 'Brand Refresh', 3, 85000, 'In Progress'), (4, 'AI Automation', 1, 450000, 'Planning'),
      (5, 'ERP System Upgrade', 5, 200000, 'Completed'), (6, 'Employee Onboarding Portal', 4, 60000, 'In Progress'),
      (7, 'Cybersecurity Audit', 6, 95000, 'Planning');

    CREATE TABLE employee_projects (emp_id INTEGER NOT NULL, project_id INTEGER NOT NULL, hours_allocated INTEGER NOT NULL, role TEXT NOT NULL, PRIMARY KEY (emp_id, project_id));
    INSERT INTO employee_projects VALUES
      (101, 1, 20, 'Lead'), (106, 1, 35, 'Contributor'), (107, 1, 30, 'Contributor'),
      (102, 2, 15, 'Lead'), (103, 2, 25, 'Contributor'), (105, 2, 20, 'Contributor'),
      (111, 3, 30, 'Lead'), (112, 3, 35, 'Contributor'), (106, 4, 30, 'Lead'),
      (107, 4, 25, 'Contributor'), (109, 5, 30, 'Lead'), (110, 5, 25, 'Contributor'),
      (104, 6, 25, 'Lead'), (113, 6, 15, 'Contributor');`,
  altInitSql: `CREATE TABLE departments (dept_id INTEGER PRIMARY KEY, dept_name TEXT NOT NULL, location TEXT NOT NULL, budget REAL NOT NULL);
    INSERT INTO departments VALUES
      (1, 'Engineering', 'San Francisco', 1550000), (2, 'Sales', 'New York', 920000),
      (3, 'Marketing', 'Chicago', 510000), (4, 'Human Resources', 'Austin', 340000),
      (5, 'Finance', 'New York', 680000), (6, 'Legal', 'San Francisco', 420000),
      (7, 'Procurement', 'Chicago', 290000);

    CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, dept_id INTEGER, manager_id INTEGER, hire_date TEXT NOT NULL, salary REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO employees VALUES
      (101, 'Elena', 'Rostova', 1, NULL, '2018-02-10', 162000, 'Active'),
      (102, 'Marcus', 'Vance', 2, NULL, '2019-07-15', 112000, 'Active'),
      (103, 'Liam', 'Chen', 2, 102, '2021-03-20', 84000, 'Active'),
      (104, 'Clara', 'Oswald', 4, NULL, '2020-11-05', 68000, 'Active'),
      (105, 'Victor', 'Stone', 2, 102, '2017-09-12', 101000, 'Active'),
      (106, 'Grace', 'Hopper', 1, 101, '2022-01-18', 148000, 'Active'),
      (107, 'Katherine', 'Johnson', 1, 101, '2021-06-22', 152000, 'Active'),
      (108, 'Arthur', 'Pendelton', 5, NULL, '2019-04-01', 74000, 'Active'),
      (109, 'Mateo', 'Silva', 5, 108, '2018-08-19', 89000, 'Active'),
      (110, 'Nora', 'Darhk', 5, 108, '2017-12-03', 91000, 'Active'),
      (111, 'Devon', 'Miles', 3, NULL, '2022-05-14', 59000, 'Inactive'),
      (112, 'Priya', 'Patel', 3, 111, '2021-10-08', 63000, 'Active'),
      (113, 'Julian', 'Bashir', 4, 104, '2016-05-25', 75000, 'Active'),
      (114, 'Miles', 'OBrien', 1, 101, '2023-02-11', 128000, 'Active');

    CREATE TABLE salaries (salary_id INTEGER PRIMARY KEY, emp_id INTEGER NOT NULL, amount REAL NOT NULL, bonus REAL, effective_year INTEGER NOT NULL);
    INSERT INTO salaries VALUES
      (1, 101, 148000, 18000, 2022), (2, 101, 162000, 24000, 2023),
      (3, 102, 102000, 9500, 2022), (4, 102, 112000, 13000, 2023),
      (5, 103, 76000, 6000, 2022), (6, 103, 84000, 8500, 2023),
      (7, 105, 94000, 10000, 2022), (8, 105, 101000, 14000, 2023),
      (9, 106, 136000, 11000, 2022), (10, 106, 148000, 16000, 2023),
      (11, 107, 141000, 13500, 2022), (12, 107, 152000, 19000, 2023),
      (13, 108, 69000, 3500, 2022), (14, 108, 74000, 5000, 2023),
      (15, 109, 83000, 6500, 2022), (16, 109, 89000, 8000, 2023);

    CREATE TABLE projects (project_id INTEGER PRIMARY KEY, project_name TEXT NOT NULL, dept_id INTEGER NOT NULL, budget REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO projects VALUES
      (1, 'Zero Trust Network', 1, 410000, 'Completed'), (2, 'Enterprise Pipeline', 2, 165000, 'In Progress'),
      (3, 'Global Rebrand', 3, 95000, 'In Progress'), (4, 'Vector Search Engine', 1, 520000, 'Planning'),
      (5, 'Treasury Automation', 5, 240000, 'Completed'), (6, 'Talent Hub', 4, 78000, 'In Progress'),
      (7, 'Compliance Shield', 6, 115000, 'Planning');

    CREATE TABLE employee_projects (emp_id INTEGER NOT NULL, project_id INTEGER NOT NULL, hours_allocated INTEGER NOT NULL, role TEXT NOT NULL, PRIMARY KEY (emp_id, project_id));
    INSERT INTO employee_projects VALUES
      (101, 1, 25, 'Lead'), (106, 1, 40, 'Contributor'), (107, 1, 35, 'Contributor'),
      (102, 2, 20, 'Lead'), (103, 2, 30, 'Contributor'), (105, 2, 25, 'Contributor'),
      (111, 3, 25, 'Lead'), (112, 3, 30, 'Contributor'), (106, 4, 35, 'Lead'),
      (107, 4, 20, 'Contributor'), (109, 5, 35, 'Lead'), (110, 5, 30, 'Contributor'),
      (104, 6, 30, 'Lead'), (113, 6, 20, 'Contributor');`,
};

export const ecommerceSchema: DatabaseSchema = {
  id: 'ecommerce',
  name: 'E-Commerce Marketplace',
  description: 'Digital retail database modeling buyers, product inventory, customer orders, line items, and product ratings.',
  icon: 'ShoppingCart',
  tables: [
    {
      name: 'categories',
      description: 'Product merchandise categories',
      columns: [
        { name: 'category_id', type: 'INTEGER', isPrimary: true },
        { name: 'category_name', type: 'TEXT' },
        { name: 'parent_id', type: 'INTEGER', isForeign: true, ref: 'categories.category_id' },
      ],
      sampleDataPreview: [
        { category_id: 1, category_name: 'Electronics', parent_id: null },
        { category_id: 2, category_name: 'Computers', parent_id: 1 },
        { category_id: 3, category_name: 'Audio', parent_id: 1 },
      ],
    },
    {
      name: 'products',
      description: 'Product catalog with prices and stock levels',
      columns: [
        { name: 'product_id', type: 'INTEGER', isPrimary: true },
        { name: 'name', type: 'TEXT' },
        { name: 'category_id', type: 'INTEGER', isForeign: true, ref: 'categories.category_id' },
        { name: 'price', type: 'REAL' },
        { name: 'cost', type: 'REAL' },
        { name: 'stock_quantity', type: 'INTEGER' },
        { name: 'is_active', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { product_id: 101, name: 'MacBook Pro 16', category_id: 2, price: 2499.0, cost: 1800.0, stock_quantity: 45, is_active: 1 },
        { product_id: 102, name: 'Dell XPS 15', category_id: 2, price: 1899.0, cost: 1350.0, stock_quantity: 30, is_active: 1 },
      ],
    },
    {
      name: 'customers',
      description: 'Registered buyers and geographic data',
      columns: [
        { name: 'customer_id', type: 'INTEGER', isPrimary: true },
        { name: 'first_name', type: 'TEXT' },
        { name: 'last_name', type: 'TEXT' },
        { name: 'email', type: 'TEXT' },
        { name: 'country', type: 'TEXT' },
        { name: 'city', type: 'TEXT' },
        { name: 'created_at', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { customer_id: 1, first_name: 'Alice', last_name: 'Walker', email: 'alice@example.com', country: 'USA', city: 'Seattle', created_at: '2023-01-15' },
        { customer_id: 9, first_name: 'Ian', last_name: 'Malcolm', email: 'ian@jurassic.org', country: 'USA', city: 'Seattle', created_at: '2023-05-25' },
      ],
    },
    {
      name: 'orders',
      description: 'Purchase transaction headers and statuses',
      columns: [
        { name: 'order_id', type: 'INTEGER', isPrimary: true },
        { name: 'customer_id', type: 'INTEGER', isForeign: true, ref: 'customers.customer_id' },
        { name: 'order_date', type: 'TEXT' },
        { name: 'status', type: 'TEXT' },
        { name: 'total_amount', type: 'REAL' },
      ],
      sampleDataPreview: [
        { order_id: 1001, customer_id: 1, order_date: '2023-04-01', status: 'Completed', total_amount: 2898.0 },
        { order_id: 1011, customer_id: 1, order_date: '2023-08-15', status: 'Completed', total_amount: 2049.0 },
      ],
    },
    {
      name: 'order_items',
      description: 'Detailed line items in each customer order',
      columns: [
        { name: 'item_id', type: 'INTEGER', isPrimary: true },
        { name: 'order_id', type: 'INTEGER', isForeign: true, ref: 'orders.order_id' },
        { name: 'product_id', type: 'INTEGER', isForeign: true, ref: 'products.product_id' },
        { name: 'quantity', type: 'INTEGER' },
        { name: 'unit_price', type: 'REAL' },
        { name: 'discount', type: 'REAL' },
      ],
      sampleDataPreview: [
        { item_id: 1, order_id: 1001, product_id: 101, quantity: 1, unit_price: 2499.0, discount: 0.0 },
      ],
    },
    {
      name: 'reviews',
      description: 'Customer ratings and feedback on products',
      columns: [
        { name: 'review_id', type: 'INTEGER', isPrimary: true },
        { name: 'product_id', type: 'INTEGER', isForeign: true, ref: 'products.product_id' },
        { name: 'customer_id', type: 'INTEGER', isForeign: true, ref: 'customers.customer_id' },
        { name: 'rating', type: 'INTEGER' },
        { name: 'comment', type: 'TEXT' },
        { name: 'review_date', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { review_id: 1, product_id: 101, customer_id: 1, rating: 5, comment: 'Superb build quality and battery life.', review_date: '2023-04-10' },
      ],
    },
  ],
  initSql: `CREATE TABLE categories (category_id INTEGER PRIMARY KEY, category_name TEXT NOT NULL, parent_id INTEGER);
    INSERT INTO categories VALUES
      (1, 'Electronics', NULL), (2, 'Computers', 1), (3, 'Audio', 1),
      (4, 'Home Goods', NULL), (5, 'Kitchen', 4), (6, 'Office Furniture', 4);

    CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT NOT NULL, category_id INTEGER NOT NULL, price REAL NOT NULL, cost REAL NOT NULL, stock_quantity INTEGER NOT NULL, is_active INTEGER NOT NULL);
    INSERT INTO products VALUES
      (101, 'MacBook Pro 16', 2, 2499.0, 1800.0, 45, 1),
      (102, 'Dell XPS 15', 2, 1899.0, 1350.0, 30, 1),
      (103, 'Sony WH-1000XM5', 3, 399.0, 240.0, 85, 1),
      (104, 'AirPods Max', 3, 549.0, 350.0, 0, 1),
      (105, 'Bose QuietComfort 45', 3, 329.0, 200.0, 25, 1),
      (106, 'Ergonomic Desk Chair', 6, 450.0, 220.0, 15, 1),
      (107, 'Electric Standing Desk', 6, 680.0, 350.0, 12, 1),
      (108, 'Espresso Machine Pro', 5, 799.0, 420.0, 8, 1),
      (109, 'Mechanical Keyboard', 2, 150.0, 80.0, 60, 1),
      (110, 'UltraWide 34-inch Monitor', 2, 850.0, 500.0, 18, 1),
      (111, 'Old iPod Nano Gen 1', 3, 99.0, 70.0, 0, 0);

    CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, email TEXT NOT NULL, country TEXT NOT NULL, city TEXT NOT NULL, created_at TEXT NOT NULL);
    INSERT INTO customers VALUES
      (1, 'Alice', 'Walker', 'alice@example.com', 'USA', 'Seattle', '2023-01-15'),
      (2, 'Bob', 'Miller', 'bob@example.com', 'Canada', 'Toronto', '2023-02-20'),
      (3, 'Charlie', 'Zhang', 'charlie@example.com', 'USA', 'Austin', '2023-03-10'),
      (4, 'Diana', 'Prince', 'diana@example.com', 'UK', 'London', '2023-03-18'),
      (5, 'Evan', 'Wright', 'evan@example.com', 'USA', 'New York', '2023-04-05'),
      (6, 'Fiona', 'Gallagher', 'fiona@example.com', 'USA', 'Chicago', '2023-04-22'),
      (7, 'George', 'Clark', 'george@example.com', 'Germany', 'Berlin', '2023-05-01'),
      (8, 'Hannah', 'Abbott', 'hannah@example.com', 'UK', 'Manchester', '2023-05-19'),
      (9, 'Ian', 'Malcolm', 'ian@jurassic.org', 'USA', 'Seattle', '2023-05-25');

    CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, order_date TEXT NOT NULL, status TEXT NOT NULL, total_amount REAL NOT NULL);
    INSERT INTO orders VALUES
      (1001, 1, '2023-04-01', 'Completed', 2898.0),
      (1002, 2, '2023-04-03', 'Completed', 399.0),
      (1003, 1, '2023-05-12', 'Completed', 549.0),
      (1004, 3, '2023-05-15', 'Cancelled', 2499.0),
      (1005, 4, '2023-06-02', 'Completed', 1130.0),
      (1006, 5, '2023-06-20', 'Completed', 150.0),
      (1007, 2, '2023-07-04', 'Completed', 799.0),
      (1008, 6, '2023-07-15', 'Pending', 850.0),
      (1009, 1, '2023-08-01', 'Completed', 329.0),
      (1010, 7, '2023-08-10', 'Completed', 1899.0),
      (1011, 1, '2023-08-15', 'Completed', 2049.0);

    CREATE TABLE order_items (item_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, product_id INTEGER NOT NULL, quantity INTEGER NOT NULL, unit_price REAL NOT NULL, discount REAL NOT NULL);
    INSERT INTO order_items VALUES
      (1, 1001, 101, 1, 2499.0, 0.0), (2, 1001, 103, 1, 399.0, 0.0),
      (3, 1002, 103, 1, 399.0, 0.0), (4, 1003, 104, 1, 549.0, 0.0),
      (5, 1004, 101, 1, 2499.0, 0.0), (6, 1005, 106, 1, 450.0, 0.0),
      (7, 1005, 107, 1, 680.0, 0.0), (8, 1006, 109, 1, 150.0, 0.0),
      (9, 1007, 108, 1, 799.0, 0.0), (10, 1008, 110, 1, 850.0, 0.0),
      (11, 1009, 105, 1, 329.0, 0.0), (12, 1010, 102, 1, 1899.0, 0.0),
      (13, 1011, 101, 1, 2499.0, 0.0), (14, 1011, 109, 1, 150.0, 0.0);

    CREATE TABLE reviews (review_id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, customer_id INTEGER NOT NULL, rating INTEGER NOT NULL, comment TEXT, review_date TEXT NOT NULL);
    INSERT INTO reviews VALUES
      (1, 101, 1, 5, 'Superb build quality and battery life.', '2023-04-10'),
      (2, 103, 2, 4, 'Noise cancelling is best in class.', '2023-04-12'),
      (3, 104, 1, 3, 'Heavy but premium metal feel.', '2023-05-20'),
      (4, 106, 4, 5, 'Saved my posture during work.', '2023-06-15'),
      (5, 108, 2, 5, 'Authentic cafe style crema.', '2023-07-20'),
      (6, 109, 5, 4, 'Clicky switches feel satisfying.', '2023-06-25'),
      (7, 102, 7, 2, 'Fan gets loud under load.', '2023-08-15');`,
  altInitSql: `CREATE TABLE categories (category_id INTEGER PRIMARY KEY, category_name TEXT NOT NULL, parent_id INTEGER);
    INSERT INTO categories VALUES
      (1, 'Electronics', NULL), (2, 'Computers', 1), (3, 'Audio', 1),
      (4, 'Home Goods', NULL), (5, 'Kitchen', 4), (6, 'Office Furniture', 4);

    CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT NOT NULL, category_id INTEGER NOT NULL, price REAL NOT NULL, cost REAL NOT NULL, stock_quantity INTEGER NOT NULL, is_active INTEGER NOT NULL);
    INSERT INTO products VALUES
      (101, 'ThinkPad X1 Carbon', 2, 2199.0, 1550.0, 38, 1),
      (102, 'Framework Laptop 16', 2, 1699.0, 1200.0, 52, 1),
      (103, 'Sennheiser Momentum 4', 3, 349.0, 210.0, 90, 1),
      (104, 'Studio Display Headphones', 3, 599.0, 380.0, 0, 1),
      (105, 'B&W Px7 S2', 3, 379.0, 230.0, 19, 1),
      (106, 'Mesh Task Chair', 6, 520.0, 260.0, 22, 1),
      (107, 'Dual Motor Sit-Stand Desk', 6, 740.0, 390.0, 9, 1),
      (108, 'Dual Boiler Espresso Maker', 5, 920.0, 490.0, 14, 1),
      (109, 'Low Profile Tactile Keyboard', 2, 180.0, 95.0, 75, 1),
      (110, 'OLED 4K 32-inch Monitor', 2, 980.0, 610.0, 11, 1),
      (111, 'Vintage MP3 Player', 3, 79.0, 50.0, 0, 0);

    CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, email TEXT NOT NULL, country TEXT NOT NULL, city TEXT NOT NULL, created_at TEXT NOT NULL);
    INSERT INTO customers VALUES
      (1, 'Nadia', 'Comaneci', 'nadia@example.com', 'USA', 'Seattle', '2023-01-10'),
      (2, 'Liam', 'Tremblay', 'liam@example.com', 'Canada', 'Toronto', '2023-02-14'),
      (3, 'Zoe', 'Washburne', 'zoe@example.com', 'USA', 'Austin', '2023-03-04'),
      (4, 'Oliver', 'Queen', 'oliver@example.com', 'UK', 'London', '2023-03-21'),
      (5, 'Maya', 'Lin', 'maya@example.com', 'USA', 'New York', '2023-04-11'),
      (6, 'Lucas', 'Scott', 'lucas@example.com', 'USA', 'Chicago', '2023-04-28'),
      (7, 'Jonas', 'Kahnwald', 'jonas@example.com', 'Germany', 'Berlin', '2023-05-09'),
      (8, 'Clara', 'Finch', 'clara@example.com', 'UK', 'Manchester', '2023-05-22');

    CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, order_date TEXT NOT NULL, status TEXT NOT NULL, total_amount REAL NOT NULL);
    INSERT INTO orders VALUES
      (1001, 1, '2023-04-02', 'Completed', 2548.0),
      (1002, 2, '2023-04-08', 'Completed', 349.0),
      (1003, 1, '2023-05-14', 'Completed', 599.0),
      (1004, 3, '2023-05-19', 'Cancelled', 2199.0),
      (1005, 4, '2023-06-05', 'Completed', 1260.0),
      (1006, 5, '2023-06-22', 'Completed', 360.0),
      (1007, 2, '2023-07-09', 'Completed', 920.0),
      (1008, 6, '2023-07-18', 'Pending', 980.0),
      (1009, 1, '2023-08-03', 'Completed', 379.0),
      (1010, 7, '2023-08-12', 'Completed', 1699.0);

    CREATE TABLE order_items (item_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, product_id INTEGER NOT NULL, quantity INTEGER NOT NULL, unit_price REAL NOT NULL, discount REAL NOT NULL);
    INSERT INTO order_items VALUES
      (1, 1001, 101, 1, 2199.0, 0.0), (2, 1001, 103, 1, 349.0, 0.0),
      (3, 1002, 103, 1, 349.0, 0.0), (4, 1003, 104, 1, 599.0, 0.0),
      (5, 1004, 101, 1, 2199.0, 0.0), (6, 1005, 106, 1, 520.0, 0.0),
      (7, 1005, 107, 1, 740.0, 0.0), (8, 1006, 109, 2, 180.0, 0.0),
      (9, 1007, 108, 1, 920.0, 0.0), (10, 1008, 110, 1, 980.0, 0.0),
      (11, 1009, 105, 1, 379.0, 0.0), (12, 1010, 102, 1, 1699.0, 0.0);

    CREATE TABLE reviews (review_id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, customer_id INTEGER NOT NULL, rating INTEGER NOT NULL, comment TEXT, review_date TEXT NOT NULL);
    INSERT INTO reviews VALUES
      (1, 101, 1, 5, 'Keyboard and chassis are top notch.', '2023-04-12'),
      (2, 103, 2, 4, 'Great battery and acoustic isolation.', '2023-04-15'),
      (3, 104, 1, 3, 'Solid soundstage.', '2023-05-22'),
      (4, 106, 4, 5, 'Very comfortable lumbar support.', '2023-06-18'),
      (5, 108, 2, 5, 'Consistent temperature control.', '2023-07-21'),
      (6, 109, 5, 4, 'Crisp low-profile switches.', '2023-06-28');`,
};

export const universitySchema: DatabaseSchema = {
  id: 'university',
  name: 'Academic University',
  description: 'Higher education academic database covering student enrollments, course offerings, grade points, and faculty departments.',
  icon: 'GraduationCap',
  tables: [
    {
      name: 'departments',
      description: 'Academic departments',
      columns: [
        { name: 'dept_id', type: 'INTEGER', isPrimary: true },
        { name: 'dept_name', type: 'TEXT' },
        { name: 'building', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { dept_id: 1, dept_name: 'Computer Science', building: 'Turing Hall' },
      ],
    },
    {
      name: 'professors',
      description: 'Faculty professors and tenure status',
      columns: [
        { name: 'prof_id', type: 'INTEGER', isPrimary: true },
        { name: 'name', type: 'TEXT' },
        { name: 'dept_id', type: 'INTEGER', isForeign: true, ref: 'departments.dept_id' },
        { name: 'tenure', type: 'INTEGER' },
        { name: 'salary', type: 'REAL' },
      ],
      sampleDataPreview: [
        { prof_id: 1, name: 'Dr. Donald Knuth', dept_id: 1, tenure: 1, salary: 165000 },
        { prof_id: 7, name: 'Dr. Alan Kay', dept_id: 1, tenure: 0, salary: 115000 },
      ],
    },
    {
      name: 'courses',
      description: 'Course catalog and credit weights',
      columns: [
        { name: 'course_id', type: 'INTEGER', isPrimary: true },
        { name: 'course_code', type: 'TEXT' },
        { name: 'title', type: 'TEXT' },
        { name: 'dept_id', type: 'INTEGER', isForeign: true, ref: 'departments.dept_id' },
        { name: 'prof_id', type: 'INTEGER', isForeign: true, ref: 'professors.prof_id' },
        { name: 'credits', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { course_id: 101, course_code: 'CS101', title: 'Intro to Algorithms', dept_id: 1, prof_id: 1, credits: 4 },
        { course_id: 501, course_code: 'BIO101', title: 'Introductory Biology', dept_id: 1, prof_id: null, credits: 3 },
      ],
    },
    {
      name: 'students',
      description: 'Undergraduate and graduate student records',
      columns: [
        { name: 'student_id', type: 'INTEGER', isPrimary: true },
        { name: 'first_name', type: 'TEXT' },
        { name: 'last_name', type: 'TEXT' },
        { name: 'major', type: 'TEXT' },
        { name: 'enrollment_year', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { student_id: 1001, first_name: 'David', last_name: 'Kim', major: 'Computer Science', enrollment_year: 2021 },
        { student_id: 1008, first_name: 'Maya', last_name: 'Lin', major: 'Physics', enrollment_year: 2023 },
      ],
    },
    {
      name: 'enrollments',
      description: 'Student course registrations and grades',
      columns: [
        { name: 'enrollment_id', type: 'INTEGER', isPrimary: true },
        { name: 'student_id', type: 'INTEGER', isForeign: true, ref: 'students.student_id' },
        { name: 'course_id', type: 'INTEGER', isForeign: true, ref: 'courses.course_id' },
        { name: 'term', type: 'TEXT' },
        { name: 'grade_score', type: 'REAL' },
        { name: 'letter_grade', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { enrollment_id: 1, student_id: 1001, course_id: 101, term: 'Fall 2022', grade_score: 94.5, letter_grade: 'A' },
      ],
    },
  ],
  initSql: `CREATE TABLE departments (dept_id INTEGER PRIMARY KEY, dept_name TEXT NOT NULL, building TEXT NOT NULL);
    INSERT INTO departments VALUES
      (1, 'Computer Science', 'Turing Hall'), (2, 'Mathematics', 'Euler Hall'),
      (3, 'Physics', 'Newton Hall'), (4, 'Economics', 'Smith Hall');

    CREATE TABLE professors (prof_id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER NOT NULL, tenure INTEGER NOT NULL, salary REAL NOT NULL);
    INSERT INTO professors VALUES
      (1, 'Dr. Donald Knuth', 1, 1, 165000), (2, 'Dr. Katherine Johnson', 2, 1, 155000),
      (3, 'Dr. Richard Feynman', 3, 1, 170000), (4, 'Dr. John Nash', 4, 1, 160000),
      (5, 'Dr. Grace Hopper', 1, 0, 120000), (6, 'Dr. Terrence Tao', 2, 0, 130000),
      (7, 'Dr. Alan Kay', 1, 0, 115000);

    CREATE TABLE courses (course_id INTEGER PRIMARY KEY, course_code TEXT NOT NULL, title TEXT NOT NULL, dept_id INTEGER NOT NULL, prof_id INTEGER, credits INTEGER NOT NULL);
    INSERT INTO courses VALUES
      (101, 'CS101', 'Intro to Algorithms', 1, 1, 4), (102, 'CS201', 'Database Systems', 1, 5, 4),
      (103, 'CS301', 'Operating Systems', 1, 1, 4), (201, 'MATH105', 'Linear Algebra', 2, 2, 3),
      (202, 'MATH205', 'Multivariable Calculus', 2, 6, 4), (301, 'PHYS101', 'Classical Mechanics', 3, 3, 4),
      (302, 'PHYS201', 'Quantum Mechanics', 3, 3, 4), (401, 'ECON101', 'Microeconomics', 4, 4, 3),
      (501, 'BIO101', 'Introductory Biology', 1, NULL, 3);

    CREATE TABLE students (student_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, major TEXT NOT NULL, enrollment_year INTEGER NOT NULL);
    INSERT INTO students VALUES
      (1001, 'David', 'Kim', 'Computer Science', 2021), (1002, 'Emma', 'Watson', 'Mathematics', 2022),
      (1003, 'Lucas', 'Silva', 'Computer Science', 2021), (1004, 'Sophia', 'Mendoza', 'Physics', 2020),
      (1005, 'Noah', 'Brown', 'Economics', 2022), (1006, 'Olivia', 'Taylor', 'Computer Science', 2023),
      (1007, 'Liam', 'Johnson', 'Mathematics', 2023), (1008, 'Maya', 'Lin', 'Physics', 2023);

    CREATE TABLE enrollments (enrollment_id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL, course_id INTEGER NOT NULL, term TEXT NOT NULL, grade_score REAL NOT NULL, letter_grade TEXT NOT NULL);
    INSERT INTO enrollments VALUES
      (1, 1001, 101, 'Fall 2022', 94.5, 'A'), (2, 1001, 102, 'Spring 2023', 89.0, 'B'),
      (3, 1001, 201, 'Fall 2022', 88.0, 'B'), (4, 1002, 201, 'Fall 2022', 96.0, 'A'),
      (5, 1002, 202, 'Spring 2023', 92.5, 'A'), (6, 1002, 101, 'Spring 2023', 85.0, 'B'),
      (7, 1003, 101, 'Fall 2022', 76.0, 'C'), (8, 1003, 102, 'Spring 2023', 82.0, 'B'),
      (9, 1004, 301, 'Fall 2022', 98.0, 'A'), (10, 1004, 302, 'Spring 2023', 91.0, 'A'),
      (11, 1004, 201, 'Fall 2022', 84.0, 'B'), (12, 1005, 401, 'Fall 2022', 74.0, 'C'),
      (13, 1005, 201, 'Spring 2023', 78.5, 'C'), (14, 1006, 101, 'Fall 2023', 91.5, 'A'),
      (15, 1007, 201, 'Fall 2023', 87.0, 'B'), (16, 1003, 101, 'Spring 2023', 84.0, 'B');`,
};

export const bankingSchema: DatabaseSchema = {
  id: 'fintech_banking',
  name: 'Fintech & Banking Transactions',
  description: 'Financial ledger system recording bank accounts, credit cards, merchant details, debit/credit transactions, and personal loans.',
  icon: 'Landmark',
  tables: [
    {
      name: 'accounts',
      description: 'Customer bank accounts and balances',
      columns: [
        { name: 'account_id', type: 'INTEGER', isPrimary: true },
        { name: 'customer_name', type: 'TEXT' },
        { name: 'account_type', type: 'TEXT' },
        { name: 'balance', type: 'REAL' },
        { name: 'opened_date', type: 'TEXT' },
        { name: 'status', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { account_id: 501, customer_name: 'James Bond', account_type: 'Checking', balance: 14250.75, opened_date: '2020-01-10', status: 'Active' },
      ],
    },
    {
      name: 'merchants',
      description: 'Retailers and service vendors',
      columns: [
        { name: 'merchant_id', type: 'INTEGER', isPrimary: true },
        { name: 'merchant_name', type: 'TEXT' },
        { name: 'category', type: 'TEXT' },
        { name: 'country', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { merchant_id: 1, merchant_name: 'Whole Foods Market', category: 'Groceries', country: 'USA' },
        { merchant_id: 9, merchant_name: 'Target Stores', category: 'Shopping', country: 'USA' },
      ],
    },
    {
      name: 'transactions',
      description: 'Ledger of all debits, credits, and merchant payments',
      columns: [
        { name: 'txn_id', type: 'INTEGER', isPrimary: true },
        { name: 'account_id', type: 'INTEGER', isForeign: true, ref: 'accounts.account_id' },
        { name: 'merchant_id', type: 'INTEGER', isForeign: true, ref: 'merchants.merchant_id' },
        { name: 'txn_type', type: 'TEXT' },
        { name: 'amount', type: 'REAL' },
        { name: 'txn_date', type: 'TEXT' },
        { name: 'is_fraud', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { txn_id: 8001, account_id: 501, merchant_id: 1, txn_type: 'Debit', amount: 142.50, txn_date: '2023-08-01 10:15:00', is_fraud: 0 },
        { txn_id: 8016, account_id: 501, merchant_id: 1, txn_type: 'Debit', amount: 142.50, txn_date: '2023-08-01 10:16:00', is_fraud: 0 },
      ],
    },
    {
      name: 'loans',
      description: 'Mortgage and personal debt facilities',
      columns: [
        { name: 'loan_id', type: 'INTEGER', isPrimary: true },
        { name: 'account_id', type: 'INTEGER', isForeign: true, ref: 'accounts.account_id' },
        { name: 'loan_type', type: 'TEXT' },
        { name: 'principal_amount', type: 'REAL' },
        { name: 'interest_rate', type: 'REAL' },
        { name: 'monthly_payment', type: 'REAL' },
        { name: 'status', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { loan_id: 1, account_id: 501, loan_type: 'Mortgage', principal_amount: 350000.0, interest_rate: 3.5, monthly_payment: 1571.0, status: 'Active' },
      ],
    },
  ],
  initSql: `CREATE TABLE accounts (account_id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, account_type TEXT NOT NULL, balance REAL NOT NULL, opened_date TEXT NOT NULL, status TEXT NOT NULL);
    INSERT INTO accounts VALUES
      (501, 'James Bond', 'Checking', 14250.75, '2020-01-10', 'Active'),
      (502, 'James Bond', 'Savings', 85000.0, '2020-01-15', 'Active'),
      (503, 'Natasha Romanoff', 'Checking', 9400.20, '2021-04-20', 'Active'),
      (504, 'Tony Stark', 'Checking', 950000.0, '2018-03-01', 'Active'),
      (505, 'Tony Stark', 'Investment', 4500000.0, '2018-03-01', 'Active'),
      (506, 'Peter Parker', 'Checking', 1200.50, '2022-09-15', 'Active'),
      (507, 'Bruce Banner', 'Savings', 34000.0, '2019-11-12', 'Frozen'),
      (508, 'Steve Rogers', 'Checking', 8900.0, '2021-06-18', 'Active');

    CREATE TABLE merchants (merchant_id INTEGER PRIMARY KEY, merchant_name TEXT NOT NULL, category TEXT NOT NULL, country TEXT NOT NULL);
    INSERT INTO merchants VALUES
      (1, 'Whole Foods Market', 'Groceries', 'USA'), (2, 'Delta Air Lines', 'Travel', 'USA'),
      (3, 'Starbucks Coffee', 'Dining', 'USA'), (4, 'Apple Store', 'Tech', 'USA'),
      (5, 'Uber Technologies', 'Transport', 'USA'), (6, 'Shell Oil Gas', 'Fuel', 'USA'),
      (7, 'Amazon Retail', 'Shopping', 'USA'), (8, 'Hilton Hotels', 'Travel', 'UK'),
      (9, 'Target Stores', 'Shopping', 'USA');

    CREATE TABLE transactions (txn_id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, merchant_id INTEGER, txn_type TEXT NOT NULL, amount REAL NOT NULL, txn_date TEXT NOT NULL, is_fraud INTEGER NOT NULL);
    INSERT INTO transactions VALUES
      (8001, 501, 1, 'Debit', 142.50, '2023-08-01 10:15:00', 0),
      (8002, 501, 3, 'Debit', 6.75, '2023-08-02 08:30:00', 0),
      (8003, 501, NULL, 'Credit', 4500.00, '2023-08-05 00:00:00', 0),
      (8004, 501, 2, 'Debit', 850.00, '2023-08-07 14:22:00', 0),
      (8005, 503, 1, 'Debit', 95.20, '2023-08-02 18:45:00', 0),
      (8006, 503, 5, 'Debit', 34.00, '2023-08-03 21:10:00', 0),
      (8007, 504, 4, 'Debit', 4200.00, '2023-08-03 12:00:00', 0),
      (8008, 504, 8, 'Debit', 12500.00, '2023-08-06 19:30:00', 0),
      (8009, 506, 3, 'Debit', 4.50, '2023-08-01 09:00:00', 0),
      (8010, 506, 7, 'Debit', 45.00, '2023-08-04 16:20:00', 0),
      (8011, 506, 1, 'Debit', 120.00, '2023-08-08 17:50:00', 0),
      (8012, 501, 7, 'Debit', 3200.00, '2023-08-10 03:15:00', 1),
      (8013, 508, 6, 'Debit', 55.00, '2023-08-02 11:20:00', 0),
      (8014, 508, 1, 'Debit', 88.00, '2023-08-06 15:40:00', 0),
      (8015, 502, NULL, 'Credit', 350.00, '2023-08-01 00:00:00', 0),
      (8016, 501, 1, 'Debit', 142.50, '2023-08-01 10:16:00', 0);

    CREATE TABLE loans (loan_id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, loan_type TEXT NOT NULL, principal_amount REAL NOT NULL, interest_rate REAL NOT NULL, monthly_payment REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO loans VALUES
      (1, 501, 'Mortgage', 350000.00, 3.5, 1571.0, 'Active'),
      (2, 503, 'Auto', 28000.00, 4.8, 525.0, 'Active'),
      (3, 506, 'Student', 35000.00, 5.2, 380.0, 'Active'),
      (4, 508, 'Personal', 10000.00, 7.5, 311.0, 'Paid Off'),
      (5, 504, 'Commercial', 1200000.00, 4.0, 5728.0, 'Active');`,
};

export const streamingSchema: DatabaseSchema = {
  id: 'cinema_streaming',
  name: 'Cinema & Streaming Platform',
  description: 'Entertainment media catalog tracking movies, directors, genres, viewership telemetry, and user audience ratings.',
  icon: 'Film',
  tables: [
    {
      name: 'genres',
      description: 'Film categories',
      columns: [
        { name: 'genre_id', type: 'INTEGER', isPrimary: true },
        { name: 'genre_name', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { genre_id: 1, genre_name: 'Sci-Fi' },
      ],
    },
    {
      name: 'movies',
      description: 'Feature films, release years, and runtime minutes',
      columns: [
        { name: 'movie_id', type: 'INTEGER', isPrimary: true },
        { name: 'title', type: 'TEXT' },
        { name: 'genre_id', type: 'INTEGER', isForeign: true, ref: 'genres.genre_id' },
        { name: 'release_year', type: 'INTEGER' },
        { name: 'duration_minutes', type: 'INTEGER' },
        { name: 'budget_millions', type: 'REAL' },
        { name: 'box_office_millions', type: 'REAL' },
      ],
      sampleDataPreview: [
        { movie_id: 1, title: 'Inception', genre_id: 1, release_year: 2010, duration_minutes: 148, budget_millions: 160.0, box_office_millions: 836.8 },
      ],
    },
    {
      name: 'actors',
      description: 'Cast members and artists',
      columns: [
        { name: 'actor_id', type: 'INTEGER', isPrimary: true },
        { name: 'actor_name', type: 'TEXT' },
        { name: 'birth_year', type: 'INTEGER' },
        { name: 'country', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { actor_id: 1, actor_name: 'Leonardo DiCaprio', birth_year: 1974, country: 'USA' },
        { actor_id: 10, actor_name: 'Gary Oldman', birth_year: 1958, country: 'UK' },
      ],
    },
    {
      name: 'movie_cast',
      description: 'Actors cast in individual films',
      columns: [
        { name: 'movie_id', type: 'INTEGER', isForeign: true, ref: 'movies.movie_id' },
        { name: 'actor_id', type: 'INTEGER', isForeign: true, ref: 'actors.actor_id' },
        { name: 'character_name', type: 'TEXT' },
        { name: 'billing_order', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { movie_id: 1, actor_id: 1, character_name: 'Dom Cobb', billing_order: 1 },
      ],
    },
    {
      name: 'ratings',
      description: 'Audience film scores and review dates',
      columns: [
        { name: 'rating_id', type: 'INTEGER', isPrimary: true },
        { name: 'movie_id', type: 'INTEGER', isForeign: true, ref: 'movies.movie_id' },
        { name: 'user_id', type: 'INTEGER' },
        { name: 'score', type: 'REAL' },
        { name: 'rated_date', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { rating_id: 1, movie_id: 1, user_id: 101, score: 9.5, rated_date: '2023-01-10' },
      ],
    },
  ],
  initSql: `CREATE TABLE genres (genre_id INTEGER PRIMARY KEY, genre_name TEXT NOT NULL);
    INSERT INTO genres VALUES (1, 'Sci-Fi'), (2, 'Drama'), (3, 'Action'), (4, 'Comedy'), (5, 'Animation'), (6, 'Thriller');

    CREATE TABLE movies (movie_id INTEGER PRIMARY KEY, title TEXT NOT NULL, genre_id INTEGER NOT NULL, release_year INTEGER NOT NULL, duration_minutes INTEGER NOT NULL, budget_millions REAL NOT NULL, box_office_millions REAL NOT NULL);
    INSERT INTO movies VALUES
      (1, 'Inception', 1, 2010, 148, 160.0, 836.8), (2, 'The Dark Knight', 3, 2008, 152, 185.0, 1005.0),
      (3, 'Interstellar', 1, 2014, 169, 165.0, 701.7), (4, 'Parasite', 2, 2019, 132, 11.4, 258.7),
      (5, 'Pulp Fiction', 2, 1994, 154, 8.5, 213.9), (6, 'Spirited Away', 5, 2001, 125, 19.0, 395.8),
      (7, 'The Grand Budapest Hotel', 4, 2014, 99, 25.0, 172.9), (8, 'Oppenheimer', 2, 2023, 180, 100.0, 957.0),
      (9, 'Spider-Man: Across the Spider-Verse', 5, 2023, 140, 100.0, 690.5), (10, 'Memento', 6, 2000, 113, 9.0, 40.0),
      (11, 'Blade Runner 2049', 1, 2017, 164, 150.0, 259.3);

    CREATE TABLE actors (actor_id INTEGER PRIMARY KEY, actor_name TEXT NOT NULL, birth_year INTEGER NOT NULL, country TEXT NOT NULL);
    INSERT INTO actors VALUES
      (1, 'Leonardo DiCaprio', 1974, 'USA'), (2, 'Christian Bale', 1974, 'UK'),
      (3, 'Matthew McConaughey', 1969, 'USA'), (4, 'Anne Hathaway', 1982, 'USA'),
      (5, 'Cillian Murphy', 1976, 'Ireland'), (6, 'Song Kang-ho', 1967, 'South Korea'),
      (7, 'Heath Ledger', 1979, 'Australia'), (8, 'Samuel L. Jackson', 1948, 'USA'),
      (9, 'Guy Pearce', 1967, 'UK'), (10, 'Gary Oldman', 1958, 'UK');

    CREATE TABLE movie_cast (movie_id INTEGER NOT NULL, actor_id INTEGER NOT NULL, character_name TEXT NOT NULL, billing_order INTEGER NOT NULL, PRIMARY KEY (movie_id, actor_id));
    INSERT INTO movie_cast VALUES
      (1, 1, 'Dom Cobb', 1), (1, 5, 'Robert Fischer', 4), (2, 2, 'Bruce Wayne / Batman', 1),
      (2, 7, 'Joker', 2), (2, 5, 'Dr. Jonathan Crane', 5), (3, 3, 'Cooper', 1),
      (3, 4, 'Brand', 2), (4, 6, 'Kim Ki-taek', 1), (5, 8, 'Jules Winnfield', 2),
      (8, 5, 'J. Robert Oppenheimer', 1), (10, 9, 'Leonard Shelby', 1);

    CREATE TABLE ratings (rating_id INTEGER PRIMARY KEY, movie_id INTEGER NOT NULL, user_id INTEGER NOT NULL, score REAL NOT NULL, rated_date TEXT NOT NULL);
    INSERT INTO ratings VALUES
      (1, 1, 101, 9.5, '2023-01-10'), (2, 1, 102, 8.5, '2023-01-12'), (3, 1, 103, 9.0, '2023-01-15'),
      (4, 2, 101, 10.0, '2023-02-01'), (5, 2, 104, 9.2, '2023-02-05'), (6, 3, 102, 9.0, '2023-03-10'),
      (7, 3, 105, 8.8, '2023-03-14'), (8, 4, 103, 9.8, '2023-04-01'), (9, 4, 104, 9.4, '2023-04-02'),
      (10, 5, 101, 9.0, '2023-04-20'), (11, 7, 105, 8.2, '2023-05-01'), (12, 8, 101, 9.6, '2023-08-01'),
      (13, 8, 102, 9.2, '2023-08-05'), (14, 9, 103, 9.1, '2023-08-10'), (15, 10, 104, 8.4, '2023-08-15');`,
};

export const librarySchema: DatabaseSchema = {
  id: 'library_system',
  name: 'Public Library Network',
  description: 'City library management system maintaining cataloged books, literary authors, patron memberships, and checkouts.',
  icon: 'BookOpen',
  tables: [
    {
      name: 'publishers',
      description: 'Book printing houses',
      columns: [
        { name: 'publisher_id', type: 'INTEGER', isPrimary: true },
        { name: 'publisher_name', type: 'TEXT' },
        { name: 'city', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { publisher_id: 1, publisher_name: 'Penguin Random House', city: 'New York' },
      ],
    },
    {
      name: 'authors',
      description: 'Writers and authors',
      columns: [
        { name: 'author_id', type: 'INTEGER', isPrimary: true },
        { name: 'author_name', type: 'TEXT' },
        { name: 'country', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { author_id: 1, author_name: 'George Orwell', country: 'UK' },
        { author_id: 7, author_name: 'Isaac Asimov', country: 'USA' },
      ],
    },
    {
      name: 'books',
      description: 'Physical copies and cataloged book inventory',
      columns: [
        { name: 'book_id', type: 'INTEGER', isPrimary: true },
        { name: 'title', type: 'TEXT' },
        { name: 'author_id', type: 'INTEGER', isForeign: true, ref: 'authors.author_id' },
        { name: 'publisher_id', type: 'INTEGER', isForeign: true, ref: 'publishers.publisher_id' },
        { name: 'genre', type: 'TEXT' },
        { name: 'pages', type: 'INTEGER' },
        { name: 'copies_total', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { book_id: 101, title: '1984', author_id: 1, publisher_id: 1, genre: 'Dystopian', pages: 328, copies_total: 8 },
      ],
    },
    {
      name: 'members',
      description: 'Library cardholders and patron accounts',
      columns: [
        { name: 'member_id', type: 'INTEGER', isPrimary: true },
        { name: 'name', type: 'TEXT' },
        { name: 'email', type: 'TEXT' },
        { name: 'join_date', type: 'TEXT' },
        { name: 'status', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { member_id: 201, name: 'Alice Smith', email: 'alice.s@email.com', join_date: '2021-02-10', status: 'Active' },
        { member_id: 207, name: 'Grace Hopper', email: 'grace@navy.mil', join_date: '2023-03-01', status: 'Active' },
      ],
    },
    {
      name: 'book_loans',
      description: 'Lending records, due dates, return dates, and late fees',
      columns: [
        { name: 'loan_id', type: 'INTEGER', isPrimary: true },
        { name: 'book_id', type: 'INTEGER', isForeign: true, ref: 'books.book_id' },
        { name: 'member_id', type: 'INTEGER', isForeign: true, ref: 'members.member_id' },
        { name: 'borrow_date', type: 'TEXT' },
        { name: 'due_date', type: 'TEXT' },
        { name: 'return_date', type: 'TEXT' },
        { name: 'late_fee', type: 'REAL' },
      ],
      sampleDataPreview: [
        { loan_id: 1, book_id: 101, member_id: 201, borrow_date: '2023-07-01', due_date: '2023-07-21', return_date: '2023-07-15', late_fee: 0.0 },
      ],
    },
  ],
  initSql: `CREATE TABLE publishers (publisher_id INTEGER PRIMARY KEY, publisher_name TEXT NOT NULL, city TEXT NOT NULL);
    INSERT INTO publishers VALUES
      (1, 'Penguin Random House', 'New York'), (2, "O'Reilly Media", 'Sebastopol'),
      (3, 'HarperCollins', 'London'), (4, 'MIT Press', 'Cambridge'), (5, 'Vintage Books', 'London');

    CREATE TABLE authors (author_id INTEGER PRIMARY KEY, author_name TEXT NOT NULL, country TEXT NOT NULL);
    INSERT INTO authors VALUES
      (1, 'George Orwell', 'UK'), (2, 'Martin Kleppmann', 'Germany'), (3, 'Haruki Murakami', 'Japan'),
      (4, 'Douglas Adams', 'UK'), (5, 'Robert C. Martin', 'USA'), (6, 'Yuval Noah Harari', 'Israel'),
      (7, 'Isaac Asimov', 'USA');

    CREATE TABLE books (book_id INTEGER PRIMARY KEY, title TEXT NOT NULL, author_id INTEGER NOT NULL, publisher_id INTEGER NOT NULL, genre TEXT NOT NULL, pages INTEGER NOT NULL, copies_total INTEGER NOT NULL);
    INSERT INTO books VALUES
      (101, '1984', 1, 1, 'Dystopian', 328, 8), (102, 'Designing Data-Intensive Applications', 2, 2, 'Tech', 616, 5),
      (103, 'Norwegian Wood', 3, 5, 'Fiction', 296, 6), (104, 'The Hitchhiker''s Guide to the Galaxy', 4, 3, 'Sci-Fi', 224, 7),
      (105, 'Clean Code', 5, 2, 'Tech', 464, 4), (106, 'Sapiens: A Brief History of Humankind', 6, 3, 'Non-Fiction', 443, 9),
      (107, 'Animal Farm', 1, 1, 'Dystopian', 141, 6), (108, 'Kafka on the Shore', 3, 5, 'Fiction', 505, 5);

    CREATE TABLE members (member_id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, join_date TEXT NOT NULL, status TEXT NOT NULL);
    INSERT INTO members VALUES
      (201, 'Alice Smith', 'alice.s@email.com', '2021-02-10', 'Active'), (202, 'Bob Johnson', 'bob.j@email.com', '2022-05-18', 'Active'),
      (203, 'Claire Redfield', 'claire@email.com', '2020-11-04', 'Active'), (204, 'Daniel Craig', 'daniel@email.com', '2023-01-12', 'Suspended'),
      (205, 'Elena Fisher', 'elena@email.com', '2022-08-30', 'Active'), (206, 'Frank Castle', 'frank@punisher.org', '2023-02-01', 'Active'),
      (207, 'Grace Hopper', 'grace@navy.mil', '2023-03-01', 'Active');

    CREATE TABLE book_loans (loan_id INTEGER PRIMARY KEY, book_id INTEGER NOT NULL, member_id INTEGER NOT NULL, borrow_date TEXT NOT NULL, due_date TEXT NOT NULL, return_date TEXT, late_fee REAL NOT NULL);
    INSERT INTO book_loans VALUES
      (1, 101, 201, '2023-07-01', '2023-07-21', '2023-07-15', 0.0), (2, 102, 202, '2023-07-05', '2023-07-25', '2023-08-01', 3.5),
      (3, 103, 203, '2023-07-10', '2023-07-30', '2023-07-28', 0.0), (4, 105, 201, '2023-07-20', '2023-08-10', NULL, 0.0),
      (5, 106, 205, '2023-07-22', '2023-08-12', '2023-08-10', 0.0), (6, 104, 204, '2023-06-01', '2023-06-21', '2023-07-10', 9.5),
      (7, 101, 202, '2023-08-01', '2023-08-21', NULL, 0.0), (8, 107, 203, '2023-08-05', '2023-08-25', NULL, 0.0),
      (9, 103, 201, '2023-07-01', '2023-07-21', '2023-07-18', 0.0),
      (10, 102, 206, '2023-08-01', '2023-08-21', NULL, 0.0);`,
};

export const saasSchema: DatabaseSchema = {
  id: 'saas_analytics',
  name: 'SaaS Product & Telemetry Analytics',
  description: 'Modern cloud SaaS software telemetry, paid tier billing, feature flags, user signups, and web events.',
  icon: 'Activity',
  tables: [
    {
      name: 'users',
      description: 'Account profile and signup attributes',
      columns: [
        { name: 'user_id', type: 'INTEGER', isPrimary: true },
        { name: 'email', type: 'TEXT' },
        { name: 'signup_date', type: 'TEXT' },
        { name: 'country', type: 'TEXT' },
        { name: 'utm_source', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { user_id: 1, email: 'alex@techcorp.io', signup_date: '2023-01-05', country: 'US', utm_source: 'google' },
        { user_id: 9, email: 'inactive@ghost.io', signup_date: '2023-04-10', country: 'US', utm_source: 'organic' },
      ],
    },
    {
      name: 'subscriptions',
      description: 'Monthly and annual subscription tiers',
      columns: [
        { name: 'sub_id', type: 'INTEGER', isPrimary: true },
        { name: 'user_id', type: 'INTEGER', isForeign: true, ref: 'users.user_id' },
        { name: 'plan_name', type: 'TEXT' },
        { name: 'monthly_price', type: 'REAL' },
        { name: 'start_date', type: 'TEXT' },
        { name: 'end_date', type: 'TEXT' },
        { name: 'status', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { sub_id: 1, user_id: 1, plan_name: 'Pro', monthly_price: 49.0, start_date: '2023-01-10', end_date: null, status: 'active' },
      ],
    },
    {
      name: 'events',
      description: 'Product usage events and event timestamps',
      columns: [
        { name: 'event_id', type: 'INTEGER', isPrimary: true },
        { name: 'user_id', type: 'INTEGER', isForeign: true, ref: 'users.user_id' },
        { name: 'event_name', type: 'TEXT' },
        { name: 'event_timestamp', type: 'TEXT' },
        { name: 'platform', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { event_id: 1001, user_id: 1, event_name: 'login', event_timestamp: '2023-05-01 08:30:00', platform: 'web' },
      ],
    },
  ],
  initSql: `CREATE TABLE users (user_id INTEGER PRIMARY KEY, email TEXT NOT NULL, signup_date TEXT NOT NULL, country TEXT NOT NULL, utm_source TEXT NOT NULL);
    INSERT INTO users VALUES
      (1, 'alex@techcorp.io', '2023-01-05', 'US', 'google'), (2, 'maya@designlab.co', '2023-01-12', 'UK', 'organic'),
      (3, 'chen@startup.sg', '2023-02-01', 'SG', 'twitter'), (4, 'sofia@berlinai.de', '2023-02-15', 'DE', 'linkedin'),
      (5, 'raj@fincloud.in', '2023-03-01', 'IN', 'google'), (6, 'oliver@studio.co.uk', '2023-03-10', 'UK', 'organic'),
      (7, 'emma@creative.ca', '2023-04-05', 'CA', 'google'), (8, 'kevin@dunder.com', '2023-04-05', 'US', 'google'),
      (9, 'inactive@ghost.io', '2023-04-10', 'US', 'organic');

    CREATE TABLE subscriptions (sub_id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, plan_name TEXT NOT NULL, monthly_price REAL NOT NULL, start_date TEXT NOT NULL, end_date TEXT, status TEXT NOT NULL);
    INSERT INTO subscriptions VALUES
      (1, 1, 'Pro', 49.00, '2023-01-10', NULL, 'active'), (2, 2, 'Enterprise', 299.00, '2023-02-01', NULL, 'active'),
      (3, 3, 'Pro', 49.00, '2023-02-05', '2023-04-05', 'churned'), (4, 4, 'Enterprise', 299.00, '2023-03-01', NULL, 'active'),
      (5, 5, 'Free', 0.00, '2023-03-01', NULL, 'active'), (6, 6, 'Pro', 49.00, '2023-03-15', '2023-05-15', 'churned'),
      (7, 7, 'Pro', 49.00, '2023-04-10', NULL, 'active'), (8, 1, 'Free', 0.00, '2022-12-01', '2023-01-10', 'churned');

    CREATE TABLE events (event_id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, event_name TEXT NOT NULL, event_timestamp TEXT NOT NULL, platform TEXT NOT NULL);
    INSERT INTO events VALUES
      (1001, 1, 'login', '2023-05-01 08:30:00', 'web'), (1002, 1, 'create_report', '2023-05-01 08:45:00', 'web'),
      (1003, 1, 'export_data', '2023-05-01 09:10:00', 'web'), (1004, 2, 'login', '2023-05-01 10:00:00', 'web'),
      (1005, 2, 'invite_member', '2023-05-01 10:30:00', 'web'), (1006, 2, 'create_report', '2023-05-01 11:15:00', 'web'),
      (1007, 3, 'login', '2023-03-15 14:00:00', 'ios'), (1008, 4, 'login', '2023-05-02 09:00:00', 'web'),
      (1009, 4, 'create_report', '2023-05-02 09:30:00', 'web'), (1010, 5, 'login', '2023-05-02 14:00:00', 'android'),
      (1011, 1, 'login', '2023-05-03 08:30:00', 'web'), (1012, 1, 'export_data', '2023-05-03 09:00:00', 'web');`,
};

export const logisticsSchema: DatabaseSchema = {
  id: 'logistics_supply',
  name: 'Supply Chain & Logistics',
  description: 'Global freight and logistics tracking warehouses, suppliers, stock counts, shipping carriers, and deliveries.',
  icon: 'Truck',
  tables: [
    {
      name: 'warehouses',
      description: 'Distribution storage facilities',
      columns: [
        { name: 'warehouse_id', type: 'INTEGER', isPrimary: true },
        { name: 'name', type: 'TEXT' },
        { name: 'city', type: 'TEXT' },
        { name: 'capacity_sqft', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { warehouse_id: 1, name: 'West Hub', city: 'Los Angeles', capacity_sqft: 250000 },
        { warehouse_id: 5, name: 'South Depot', city: 'Atlanta', capacity_sqft: 150000 },
      ],
    },
    {
      name: 'suppliers',
      description: 'Raw material and goods suppliers',
      columns: [
        { name: 'supplier_id', type: 'INTEGER', isPrimary: true },
        { name: 'supplier_name', type: 'TEXT' },
        { name: 'country', type: 'TEXT' },
        { name: 'rating', type: 'REAL' },
      ],
      sampleDataPreview: [
        { supplier_id: 1, supplier_name: 'Apex Manufacturing', country: 'Taiwan', rating: 4.8 },
        { supplier_id: 6, supplier_name: 'Kyoto Robotics', country: 'Japan', rating: 4.5 },
      ],
    },
    {
      name: 'inventory',
      description: 'Current storage stock by item and warehouse',
      columns: [
        { name: 'inv_id', type: 'INTEGER', isPrimary: true },
        { name: 'item_name', type: 'TEXT' },
        { name: 'warehouse_id', type: 'INTEGER', isForeign: true, ref: 'warehouses.warehouse_id' },
        { name: 'supplier_id', type: 'INTEGER', isForeign: true, ref: 'suppliers.supplier_id' },
        { name: 'quantity_on_hand', type: 'INTEGER' },
        { name: 'reorder_level', type: 'INTEGER' },
      ],
      sampleDataPreview: [
        { inv_id: 1, item_name: 'Microchips A1', warehouse_id: 1, supplier_id: 1, quantity_on_hand: 12000, reorder_level: 5000 },
      ],
    },
    {
      name: 'shipments',
      description: 'Freight consignments and delivery dates',
      columns: [
        { name: 'shipment_id', type: 'INTEGER', isPrimary: true },
        { name: 'origin_warehouse_id', type: 'INTEGER', isForeign: true, ref: 'warehouses.warehouse_id' },
        { name: 'destination_city', type: 'TEXT' },
        { name: 'carrier', type: 'TEXT' },
        { name: 'ship_date', type: 'TEXT' },
        { name: 'delivery_date', type: 'TEXT' },
        { name: 'shipping_cost', type: 'REAL' },
        { name: 'status', type: 'TEXT' },
      ],
      sampleDataPreview: [
        { shipment_id: 901, origin_warehouse_id: 1, destination_city: 'Seattle', carrier: 'FedEx', ship_date: '2023-08-01', delivery_date: '2023-08-03', shipping_cost: 420.0, status: 'Delivered' },
      ],
    },
  ],
  initSql: `CREATE TABLE warehouses (warehouse_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL, capacity_sqft INTEGER NOT NULL);
    INSERT INTO warehouses VALUES
      (1, 'West Hub', 'Los Angeles', 250000), (2, 'East Hub', 'Newark', 320000),
      (3, 'Central Depot', 'Dallas', 180000), (4, 'Midwest Terminal', 'Chicago', 210000),
      (5, 'South Depot', 'Atlanta', 150000);

    CREATE TABLE suppliers (supplier_id INTEGER PRIMARY KEY, supplier_name TEXT NOT NULL, country TEXT NOT NULL, rating REAL NOT NULL);
    INSERT INTO suppliers VALUES
      (1, 'Apex Manufacturing', 'Taiwan', 4.8), (2, 'Nordic Metalworks', 'Sweden', 4.6),
      (3, 'Bavaria Parts GmbH', 'Germany', 4.9), (4, 'Shenzhen Electronics', 'China', 4.2),
      (5, 'Tokyo Precision', 'Japan', 4.7), (6, 'Kyoto Robotics', 'Japan', 4.5);

    CREATE TABLE inventory (inv_id INTEGER PRIMARY KEY, item_name TEXT NOT NULL, warehouse_id INTEGER NOT NULL, supplier_id INTEGER NOT NULL, quantity_on_hand INTEGER NOT NULL, reorder_level INTEGER NOT NULL);
    INSERT INTO inventory VALUES
      (1, 'Microchips A1', 1, 1, 12000, 5000), (2, 'Titanium Screws', 1, 2, 450, 1000),
      (3, 'Precision Sensors', 2, 3, 3400, 2000), (4, 'Display Panels', 2, 4, 1800, 2500),
      (5, 'Stepper Motors', 3, 5, 920, 1500), (6, 'Lithium Batteries', 4, 4, 5200, 3000),
      (7, 'Aluminum Casings', 3, 2, 750, 1200), (8, 'Optical Lenses', 1, 5, 2100, 1000);

    CREATE TABLE shipments (shipment_id INTEGER PRIMARY KEY, origin_warehouse_id INTEGER NOT NULL, destination_city TEXT NOT NULL, carrier TEXT NOT NULL, ship_date TEXT NOT NULL, delivery_date TEXT, shipping_cost REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO shipments VALUES
      (901, 1, 'Seattle', 'FedEx', '2023-08-01', '2023-08-03', 420.00, 'Delivered'),
      (902, 2, 'Boston', 'DHL', '2023-08-02', '2023-08-04', 310.00, 'Delivered'),
      (903, 1, 'Phoenix', 'FedEx', '2023-08-05', '2023-08-07', 280.00, 'Delivered'),
      (904, 3, 'Houston', 'UPS', '2023-08-06', '2023-08-07', 190.00, 'Delivered'),
      (905, 4, 'Detroit', 'UPS', '2023-08-08', NULL, 240.00, 'In Transit'),
      (906, 2, 'Miami', 'DHL', '2023-08-09', NULL, 580.00, 'Delayed'),
      (907, 1, 'San Francisco', 'FedEx', '2023-08-10', '2023-08-11', 150.00, 'Delivered'),
      (908, 3, 'Seattle', 'UPS', '2023-08-12', '2023-08-14', 360.00, 'Delivered');`,
};

export const allSchemas: DatabaseSchema[] = [
  companyHrSchema,
  ecommerceSchema,
  universitySchema,
  bankingSchema,
  streamingSchema,
  librarySchema,
  saasSchema,
  logisticsSchema,
];

export function getDatabaseSchema(id: DatabaseId): DatabaseSchema {
  const schema = allSchemas.find((s) => s.id === id);
  if (!schema) {
    throw new Error(`Schema not found: ${id}`);
  }
  return schema;
}
