module.exports = function(addQ) {
  // ==========================================
  // TOPIC 6: INNER & Multi-Table Joins (18)
  // ==========================================
  addQ('Employees with Department Names', 'Easy', 'INNER & Multi-Table Joins', 'company_hr',
    'Select employee first name, last name, salary, and their department name using an INNER JOIN.',
    ['first_name', 'last_name', 'salary', 'dept_name'], false,
    'SELECT e.first_name, e.last_name, e.salary, d.dept_name FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id;',
    'SELECT e.first_name, e.last_name, e.salary, d.dept_name FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id;',
    "Join employees and departments on their shared dept_id key.",
    "An INNER JOIN between employees (aliased e) and departments (aliased d) on e.dept_id = d.dept_id pairs each employee record with its matching department row so d.dept_name can be projected alongside employee details. Qualifying shared column names with table aliases prevents ambiguous column errors when dept_id appears in both tables. Switching to LEFT JOIN is an alternative if employees with a NULL dept_id ever needed to stay visible.");

  addQ('Employees and Their Assigned Projects', 'Medium', 'INNER & Multi-Table Joins', 'company_hr',
    'List employee first name, last name, project name, and hours allocated by joining employees, employee_projects, and projects.',
    ['first_name', 'last_name', 'project_name', 'hours_allocated'], false,
    'SELECT e.first_name, e.last_name, p.project_name, ep.hours_allocated FROM employees e INNER JOIN employee_projects ep ON e.emp_id = ep.emp_id INNER JOIN projects p ON ep.project_id = p.project_id;',
    'SELECT e.first_name, e.last_name, p.project_name, ep.hours_allocated FROM employees e INNER JOIN employee_projects ep ON e.emp_id = ep.emp_id INNER JOIN projects p ON ep.project_id = p.project_id;',
    "Join employees to projects through the employee_projects junction table on matching IDs.",
    "Because employees and projects share a many-to-many relationship, an associative junction table (employee_projects) sits between them and requires two consecutive INNER JOIN steps: employees to employee_projects on emp_id, and employee_projects to projects on project_id. Selecting columns from all three tables surfaces staff names alongside project names and allocated hours. A frequent mistake is omitting one of the join conditions, which creates a Cartesian product, or trying to join employees directly to projects without the junction table.");

  addQ('Employee and Manager Direct Reports', 'Medium', 'INNER & Multi-Table Joins', 'company_hr',
    "List employee full name and their manager's full name using a self-join on employees.",
    ['employee_name', 'manager_name'], false,
    "SELECT e.first_name || ' ' || e.last_name AS employee_name, m.first_name || ' ' || m.last_name AS manager_name FROM employees e INNER JOIN employees m ON e.manager_id = m.emp_id;",
    "SELECT e.first_name || ' ' || e.last_name AS employee_name, m.first_name || ' ' || m.last_name AS manager_name FROM employees e INNER JOIN employees m ON e.manager_id = m.emp_id;",
    "Join the employees table to itself under two aliases, matching each employee's manager_id to the manager's emp_id.",
    "A self-join aliases the employees table twice—once as e for subordinates and once as m for managers—joining on e.manager_id = m.emp_id to resolve hierarchical reporting lines within one table. Concatenating first_name and last_name with SQLite's || operator formats both full names cleanly. Using INNER JOIN excludes top-level executives whose manager_id is NULL; switching to LEFT JOIN is the alternative if un-managed executives should still appear.");

  addQ('Products with Category Name', 'Easy', 'INNER & Multi-Table Joins', 'ecommerce',
    'List product name, price, and category_name by joining products with categories.',
    ['name', 'category_name', 'price'], false,
    'SELECT p.name, c.category_name, p.price FROM products p INNER JOIN categories c ON p.category_id = c.category_id;',
    'SELECT p.name, c.category_name, p.price FROM products p INNER JOIN categories c ON p.category_id = c.category_id;',
    "Join products with categories using category_id.",
    "Joining products (p) to categories (c) via INNER JOIN ON p.category_id = c.category_id resolves each product's numeric category_id into its readable category_name. Table aliases keep the SELECT and ON clauses concise and unambiguous. Forgetting the ON join condition creates a cross join multiplying every product by every category.");

  addQ('Customer Orders with Customer Details', 'Medium', 'INNER & Multi-Table Joins', 'ecommerce',
    'Retrieve order_id, order_date, customer full name, and total_amount for all orders.',
    ['order_id', 'order_date', 'customer_name', 'total_amount'], false,
    "SELECT o.order_id, o.order_date, c.first_name || ' ' || c.last_name AS customer_name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.customer_id;",
    "SELECT o.order_id, o.order_date, c.first_name || ' ' || c.last_name AS customer_name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.customer_id;",
    "Combine orders and customers on customer_id and concatenate each customer's first and last name.",
    "An INNER JOIN between orders and customers on customer_id enriches each order header with the buyer's name from the dimension table. Using SQLite's || string concatenation operator combines first_name and last_name with a separating space into customer_name. A common mistake is forgetting to alias ambiguous columns or concatenating without a space separator, while CONCAT() is not supported natively in SQLite.");

  addQ('Detailed Line Items with Product Names', 'Medium', 'INNER & Multi-Table Joins', 'ecommerce',
    'List order_id, product name, quantity, and total line price (line_total = quantity * unit_price).',
    ['order_id', 'name', 'quantity', 'line_total'], false,
    'SELECT oi.order_id, p.name, oi.quantity, (oi.quantity * oi.unit_price) AS line_total FROM order_items oi INNER JOIN products p ON oi.product_id = p.product_id;',
    'SELECT oi.order_id, p.name, oi.quantity, (oi.quantity * oi.unit_price) AS line_total FROM order_items oi INNER JOIN products p ON oi.product_id = p.product_id;',
    "Join order_items to products on product_id and multiply quantity by unit_price for each line item.",
    "Joining order_items with products on product_id brings product names onto each order line while multiplying oi.quantity * oi.unit_price calculates the extended line_total. Notice that unit_price lives on order_items to preserve historical checkout pricing rather than relying on current products.price. Multiplying by p.price instead of oi.unit_price is a common error if catalog prices changed after the order was placed.");

  addQ('Customer Reviews with Product Information', 'Medium', 'INNER & Multi-Table Joins', 'ecommerce',
    'Select customer first name, product name, review rating, and review comment.',
    ['first_name', 'product_name', 'rating', 'comment'], false,
    'SELECT c.first_name, p.name AS product_name, r.rating, r.comment FROM reviews r INNER JOIN customers c ON r.customer_id = c.customer_id INNER JOIN products p ON r.product_id = p.product_id;',
    'SELECT c.first_name, p.name AS product_name, r.rating, r.comment FROM reviews r INNER JOIN customers c ON r.customer_id = c.customer_id INNER JOIN products p ON r.product_id = p.product_id;',
    "Chain two joins from reviews to customers and products using their respective foreign keys.",
    "The reviews table acts as a bridge connecting customers and products, so joining reviews to customers on customer_id and to products on product_id resolves both author and item attributes in one query. Each inner join follows a foreign-key to primary-key relationship so review rows remain 1-to-1 without duplication. A common mistake is leaving out table prefixes on shared column names, or failing to alias p.name as product_name.");

  addQ('Courses with Professor and Department', 'Medium', 'INNER & Multi-Table Joins', 'university',
    'List course title, professor name, and department name.',
    ['title', 'professor_name', 'dept_name'], false,
    'SELECT c.title, p.name AS professor_name, d.dept_name FROM courses c INNER JOIN professors p ON c.prof_id = p.prof_id INNER JOIN departments d ON c.dept_id = d.dept_id;',
    'SELECT c.title, p.name AS professor_name, d.dept_name FROM courses c INNER JOIN professors p ON c.prof_id = p.prof_id INNER JOIN departments d ON c.dept_id = d.dept_id;',
    "Join courses with professors on prof_id and with departments on dept_id.",
    "This star-schema style lookup joins the courses table to two dimension tables—professors via prof_id and departments via dept_id—to replace numeric foreign keys with readable names. Aliasing p.name as professor_name prevents ambiguity if multiple tables share generic name columns. Joining professors to departments directly instead of joining both through courses is a common mistake that links instructors to courses they do not teach.");

  addQ('Student Course Enrollments with Grades', 'Medium', 'INNER & Multi-Table Joins', 'university',
    'Display student full name, course title, and letter_grade.',
    ['student_name', 'course_title', 'letter_grade'], false,
    "SELECT s.first_name || ' ' || s.last_name AS student_name, c.title AS course_title, e.letter_grade FROM enrollments e INNER JOIN students s ON e.student_id = s.student_id INNER JOIN courses c ON e.course_id = c.course_id;",
    "SELECT s.first_name || ' ' || s.last_name AS student_name, c.title AS course_title, e.letter_grade FROM enrollments e INNER JOIN students s ON e.student_id = s.student_id INNER JOIN courses c ON e.course_id = c.course_id;",
    "Join enrollments with students and courses on their ID columns and concatenate student first and last names.",
    "Joining the enrollments junction table to students on student_id and to courses on course_id assembles readable transcript records from normalized academic tables. SQLite string concatenation via || merges first_name and last_name into student_name, while aliasing c.title clarifies the course title column. Forgetting one of the foreign-key join predicates produces cross-product rows pairing every student with every course.");

  addQ('Transactions with Merchant and Account Info', 'Medium', 'INNER & Multi-Table Joins', 'fintech_banking',
    'List txn_id, customer_name, merchant_name, and transaction amount for transactions that have a merchant.',
    ['txn_id', 'customer_name', 'merchant_name', 'amount'], false,
    'SELECT t.txn_id, a.customer_name, m.merchant_name, t.amount FROM transactions t INNER JOIN accounts a ON t.account_id = a.account_id INNER JOIN merchants m ON t.merchant_id = m.merchant_id;',
    'SELECT t.txn_id, a.customer_name, m.merchant_name, t.amount FROM transactions t INNER JOIN accounts a ON t.account_id = a.account_id INNER JOIN merchants m ON t.merchant_id = m.merchant_id;',
    "Join transactions to accounts and merchants so transactions without a merchant_id are excluded automatically.",
    "Using INNER JOIN from transactions to both accounts (on account_id) and merchants (on merchant_id) simultaneously enriches account customer names and filters out peer-to-peer or ATM transfers where merchant_id is NULL. Because NULL never matches any merchant primary key in an INNER JOIN, merchant-less transactions drop out cleanly without needing an extra WHERE filter. Switching the merchants join to LEFT JOIN would wrongly retain non-merchant transactions with NULL merchant_name.");

  addQ('Active Loans with Account Details', 'Medium', 'INNER & Multi-Table Joins', 'fintech_banking',
    'Find loan_id, customer_name, loan_type, and monthly_payment for Active loans.',
    ['loan_id', 'customer_name', 'loan_type', 'monthly_payment'], false,
    "SELECT l.loan_id, a.customer_name, l.loan_type, l.monthly_payment FROM loans l INNER JOIN accounts a ON l.account_id = a.account_id WHERE l.status = 'Active';",
    "SELECT l.loan_id, a.customer_name, l.loan_type, l.monthly_payment FROM loans l INNER JOIN accounts a ON l.account_id = a.account_id WHERE l.status = 'Active';",
    "Join loans to accounts on account_id and filter for loans whose status is Active.",
    "Joining loans with accounts on account_id pairs loan terms with the borrower's customer_name, while WHERE l.status = 'Active' isolates open loans from paid-off or defaulted ones. Always qualify status with the loans alias (l.status) in multi-table joins so column references stay clear if the other table also adds a status column. A common mistake is omitting the status filter or applying string comparisons with mismatched casing.");

  addQ('Movies with Genre Names', 'Easy', 'INNER & Multi-Table Joins', 'cinema_streaming',
    'Select movie title, genre_name, and box_office_millions.',
    ['title', 'genre_name', 'box_office_millions'], false,
    'SELECT m.title, g.genre_name, m.box_office_millions FROM movies m INNER JOIN genres g ON m.genre_id = g.genre_id;',
    'SELECT m.title, g.genre_name, m.box_office_millions FROM movies m INNER JOIN genres g ON m.genre_id = g.genre_id;',
    "Combine movies and genres with an inner join matching on genre_id.",
    "An INNER JOIN between movies (m) and genres (g) on m.genre_id = g.genre_id enriches movie titles and box office grosses with each film's genre_name. Using an explicit JOIN ... ON clause is cleaner and less error-prone than older comma-separated FROM syntax, which risks accidental Cartesian products if the WHERE join filter is omitted.");

  addQ('Movie Cast List with Characters', 'Medium', 'INNER & Multi-Table Joins', 'cinema_streaming',
    'List movie title, actor_name, and character_name.',
    ['title', 'actor_name', 'character_name'], false,
    'SELECT m.title, a.actor_name, mc.character_name FROM movie_cast mc INNER JOIN movies m ON mc.movie_id = m.movie_id INNER JOIN actors a ON mc.actor_id = a.actor_id;',
    'SELECT m.title, a.actor_name, mc.character_name FROM movie_cast mc INNER JOIN movies m ON mc.movie_id = m.movie_id INNER JOIN actors a ON mc.actor_id = a.actor_id;',
    "Link movies and actors through the movie_cast junction table using two inner joins.",
    "Because multiple actors appear in multiple films, movie_cast serves as the junction table connecting movies on movie_id and actors on actor_id. Selecting m.title, a.actor_name, and mc.character_name pulls attributes from all three tables into a single cast sheet. Using LEFT JOIN from movies would include uncast films with NULL actors, whereas INNER JOIN cleanly lists actual cast credits.");

  addQ('Books with Author and Publisher', 'Medium', 'INNER & Multi-Table Joins', 'library_system',
    'Select book title, author_name, publisher_name, and pages.',
    ['title', 'author_name', 'publisher_name', 'pages'], false,
    'SELECT b.title, a.author_name, p.publisher_name, b.pages FROM books b INNER JOIN authors a ON b.author_id = a.author_id INNER JOIN publishers p ON b.publisher_id = p.publisher_id;',
    'SELECT b.title, a.author_name, p.publisher_name, b.pages FROM books b INNER JOIN authors a ON b.author_id = a.author_id INNER JOIN publishers p ON b.publisher_id = p.publisher_id;',
    "Join books with authors on author_id and publishers on publisher_id.",
    "Joining books to both the authors and publishers lookup tables resolves both foreign keys into author_name and publisher_name alongside the book's title and page count. Structuring queries from the central fact or entity table (books) outward to reference tables keeps join cardinality 1-to-1 and avoids unintended row multiplication. A frequent error is joining authors and publishers to each other instead of linking both to books.");

  addQ('Active Book Loans with Member Info', 'Medium', 'INNER & Multi-Table Joins', 'library_system',
    'List loan_id, member name, and book title for loans that have not yet been returned.',
    ['loan_id', 'member_name', 'book_title'], false,
    'SELECT l.loan_id, m.name AS member_name, b.title AS book_title FROM book_loans l INNER JOIN members m ON l.member_id = m.member_id INNER JOIN books b ON l.book_id = b.book_id WHERE l.return_date IS NULL;',
    'SELECT l.loan_id, m.name AS member_name, b.title AS book_title FROM book_loans l INNER JOIN members m ON l.member_id = m.member_id INNER JOIN books b ON l.book_id = b.book_id WHERE l.return_date IS NULL;',
    "Join book_loans to members and books, then filter for loans where return_date is null.",
    "Joining book_loans to members on member_id and books on book_id identifies who borrowed which title, while WHERE l.return_date IS NULL filters specifically to unreturned checkouts. In SQL, missing values must be tested with IS NULL rather than = NULL because equality against NULL always evaluates to unknown and returns zero rows. Also make sure to alias m.name and b.title as requested to match the output schema.");

  addQ('User Events with Subscription Status', 'Medium', 'INNER & Multi-Table Joins', 'saas_analytics',
    'List user email, subscription plan_name, and event_name.',
    ['email', 'plan_name', 'event_name'], false,
    'SELECT u.email, s.plan_name, e.event_name FROM events e INNER JOIN users u ON e.user_id = u.user_id INNER JOIN subscriptions s ON u.user_id = s.user_id;',
    'SELECT u.email, s.plan_name, e.event_name FROM events e INNER JOIN users u ON e.user_id = u.user_id INNER JOIN subscriptions s ON u.user_id = s.user_id;',
    "Join events to users on user_id and users to subscriptions on user_id.",
    "Joining events with users and subscriptions on user_id connects behavioral telemetry events directly to each user's email and billing plan_name. Be mindful of cardinality: if a user holds more than one subscription record over time, joining directly to subscriptions repeats their events per subscription row unless filtered to a specific status. Using DISTINCT or filtering active subscriptions is a common alternative when one plan per user is expected.");

  addQ('Inventory with Warehouse and Supplier', 'Medium', 'INNER & Multi-Table Joins', 'logistics_supply',
    'List item_name, warehouse name, and supplier_name.',
    ['item_name', 'warehouse_name', 'supplier_name'], false,
    'SELECT i.item_name, w.name AS warehouse_name, s.supplier_name FROM inventory i INNER JOIN warehouses w ON i.warehouse_id = w.warehouse_id INNER JOIN suppliers s ON i.supplier_id = s.supplier_id;',
    'SELECT i.item_name, w.name AS warehouse_name, s.supplier_name FROM inventory i INNER JOIN warehouses w ON i.warehouse_id = w.warehouse_id INNER JOIN suppliers s ON i.supplier_id = s.supplier_id;',
    "Join inventory to warehouses on warehouse_id and to suppliers on supplier_id.",
    "An inventory record links a physical storage location and a sourcing vendor, so joining inventory to warehouses and suppliers resolves both foreign keys into readable names. Aliasing w.name as warehouse_name distinguishes it clearly alongside item_name and supplier_name. A common mistake is joining warehouses and suppliers directly without going through inventory, which has no direct relationship key.");

  addQ('Delivered Shipments Origin Warehouse', 'Medium', 'INNER & Multi-Table Joins', 'logistics_supply',
    'Find shipment_id, origin warehouse city, destination_city, and carrier for Delivered shipments.',
    ['shipment_id', 'origin_city', 'destination_city', 'carrier'], false,
    "SELECT s.shipment_id, w.city AS origin_city, s.destination_city, s.carrier FROM shipments s INNER JOIN warehouses w ON s.origin_warehouse_id = w.warehouse_id WHERE s.status = 'Delivered';",
    "SELECT s.shipment_id, w.city AS origin_city, s.destination_city, s.carrier FROM shipments s INNER JOIN warehouses w ON s.origin_warehouse_id = w.warehouse_id WHERE s.status = 'Delivered';",
    "Join shipments to warehouses using origin_warehouse_id and filter for Delivered status.",
    "Joining shipments to warehouses on s.origin_warehouse_id = w.warehouse_id resolves each shipment's departure city from the warehouse table, while WHERE s.status = 'Delivered' narrows results to completed deliveries. Notice the asymmetric foreign-key name (origin_warehouse_id vs warehouse_id), which is easy to misspell or join on destination_city by mistake. Qualifying s.status ensures clarity when multiple tables are in scope.");

  // ==========================================
  // TOPIC 7: LEFT & Outer Joins (18)
  // ==========================================
  addQ('All Departments and Employee Headcounts', 'Medium', 'LEFT & Outer Joins', 'company_hr',
    'List all department names and their headcount, including departments with zero employees.',
    ['dept_name', 'headcount'], false,
    'SELECT d.dept_name, COUNT(e.emp_id) AS headcount FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id GROUP BY d.dept_name;',
    'SELECT d.dept_name, COUNT(e.emp_id) AS headcount FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id GROUP BY d.dept_name;',
    "Use a LEFT JOIN from departments to employees and count e.emp_id rather than all rows.",
    "A LEFT JOIN from departments to employees preserves every department—even empty ones with zero assigned staff—by padding unmatched right-hand columns with NULL. Counting COUNT(e.emp_id) instead of COUNT(*) is the crucial step because COUNT(column) skips NULLs, returning 0 for empty departments whereas COUNT(*) would mistakenly count the NULL-padded row as 1. Using an INNER JOIN is another common mistake that drops zero-headcount departments completely.");

  addQ('Departments with No Employees', 'Medium', 'LEFT & Outer Joins', 'company_hr',
    'Identify departments that currently have no employees assigned.',
    ['dept_name'], false,
    'SELECT d.dept_name FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id WHERE e.emp_id IS NULL;',
    'SELECT d.dept_name FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id WHERE e.emp_id IS NULL;',
    "LEFT JOIN departments to employees and filter for rows where the employee key is null.",
    "This anti-join pattern starts with a LEFT JOIN from departments to employees so unmatched departments receive NULL across all employee columns, and then filters WHERE e.emp_id IS NULL to isolate departments with zero staff. Testing for NULL on the primary key of the right-hand table reliably distinguishes unmatched parents from employees who merely have null optional fields. Using NOT IN (SELECT dept_id FROM employees) is an alternative, though it silently returns zero rows if any employee has a NULL dept_id.");

  addQ('Projects with No Assigned Employees', 'Medium', 'LEFT & Outer Joins', 'company_hr',
    'Find project names that currently have no staff allocated to them.',
    ['project_name'], false,
    'SELECT p.project_name FROM projects p LEFT JOIN employee_projects ep ON p.project_id = ep.project_id WHERE ep.emp_id IS NULL;',
    'SELECT p.project_name FROM projects p LEFT JOIN employee_projects ep ON p.project_id = ep.project_id WHERE ep.emp_id IS NULL;',
    "LEFT JOIN projects to employee_projects and keep only projects with no matching assignment row.",
    "A LEFT JOIN from projects to employee_projects preserves unassigned projects with NULL junction columns, allowing WHERE ep.emp_id IS NULL to pinpoint initiatives without allocated staff. Using a LEFT JOIN anti-join is often faster and safer against NULL edge cases than NOT IN subqueries. A common alternative is a correlated NOT EXISTS subquery checking employee_projects for matching project_id rows.");

  addQ('All Customers and Their Total Spend', 'Medium', 'LEFT & Outer Joins', 'ecommerce',
    'List customer full name and their total spend on Completed orders. If a customer has no completed orders, show 0 or NULL.',
    ['customer_name', 'total_spent'], false,
    "SELECT c.first_name || ' ' || c.last_name AS customer_name, SUM(o.total_amount) AS total_spent FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'Completed' GROUP BY c.customer_id, customer_name;",
    "SELECT c.first_name || ' ' || c.last_name AS customer_name, SUM(o.total_amount) AS total_spent FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'Completed' GROUP BY c.customer_id, customer_name;",
    "LEFT JOIN customers to orders while putting the Completed status condition inside the ON clause instead of WHERE.",
    "Placing o.status = 'Completed' inside the LEFT JOIN ON clause filters order rows before joining, ensuring customers with only cancelled or zero orders still appear in the output with NULL (or 0) total_spent. Moving o.status = 'Completed' into the WHERE clause is a frequent mistake that discards unmatched rows where o.status is NULL, turning the outer join into an inner join. Wrapping SUM(o.total_amount) in COALESCE(..., 0) is an alternative if zeros are preferred over NULLs.");

  addQ('Customers Who Never Placed an Order', 'Medium', 'LEFT & Outer Joins', 'ecommerce',
    'Find customers who have never placed any orders.',
    ['customer_id', 'first_name', 'last_name'], false,
    'SELECT c.customer_id, c.first_name, c.last_name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;',
    'SELECT c.customer_id, c.first_name, c.last_name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;',
    "Left join customers to orders and filter for rows where the order key is missing.",
    "An outer anti-join using LEFT JOIN from customers to orders retains every customer row and attaches NULLs to order columns when no matching order exists. Filtering WHERE o.order_id IS NULL then isolates registered customers who have zero orders. A common mistake is using an INNER JOIN or filtering with = NULL instead of IS NULL; alternatively, a correlated NOT EXISTS subquery achieves the same result without relying on NULL-padding.");

  addQ('Products Never Ordered', 'Medium', 'LEFT & Outer Joins', 'ecommerce',
    'Find products that have never appeared in any order_items.',
    ['product_id', 'name'], false,
    'SELECT p.product_id, p.name FROM products p LEFT JOIN order_items oi ON p.product_id = oi.product_id WHERE oi.item_id IS NULL;',
    'SELECT p.product_id, p.name FROM products p LEFT JOIN order_items oi ON p.product_id = oi.product_id WHERE oi.item_id IS NULL;',
    "Left join products to order_items and keep rows with no matching line item ID.",
    "By starting with products and applying a LEFT JOIN to order_items on product_id, unpurchased items remain in the result set with NULL order-line attributes. Filtering WHERE oi.item_id IS NULL surfaces every product that has never appeared in an order line. Avoid filtering oi.item_id = NULL, which always evaluates to unknown, or using NOT IN if the subquery column could ever contain NULLs.");

  addQ('Products Without Any Reviews', 'Medium', 'LEFT & Outer Joins', 'ecommerce',
    'Find products that have zero customer reviews.',
    ['product_id', 'name'], false,
    'SELECT p.product_id, p.name FROM products p LEFT JOIN reviews r ON p.product_id = r.product_id WHERE r.review_id IS NULL;',
    'SELECT p.product_id, p.name FROM products p LEFT JOIN reviews r ON p.product_id = r.product_id WHERE r.review_id IS NULL;',
    "Left join products to reviews and filter for missing review identifiers.",
    "Using a LEFT JOIN from products to reviews preserves every catalog item regardless of feedback volume, then WHERE r.review_id IS NULL selects only products with zero matching reviews. Checking the primary key of the right-hand table for NULL is safer than checking nullable fields like r.comment, which could be NULL even when a rating exists. A correlated NOT EXISTS check against reviews is a clean alternative.");

  addQ('Professors Without Assigned Courses', 'Medium', 'LEFT & Outer Joins', 'university',
    'Find professors who are currently not assigned to teach any courses.',
    ['name'], false,
    'SELECT p.name FROM professors p LEFT JOIN courses c ON p.prof_id = c.prof_id WHERE c.course_id IS NULL;',
    'SELECT p.name FROM professors p LEFT JOIN courses c ON p.prof_id = c.prof_id WHERE c.course_id IS NULL;',
    "Left join professors to courses and isolate rows where the course identifier is null.",
    "A LEFT JOIN from professors to courses keeps faculty members who do not teach any class, padding their course columns with NULLs so WHERE c.course_id IS NULL identifies unassigned professors. Choosing c.course_id (the primary key of courses) ensures real courses never look unmatched. Using NOT IN (SELECT prof_id FROM courses) is a risky alternative because a single course with a NULL prof_id would cause the entire query to return empty.");

  addQ('Students Without Any Enrollments', 'Medium', 'LEFT & Outer Joins', 'university',
    'Find students who have zero enrollment records.',
    ['student_id', 'first_name', 'last_name'], false,
    'SELECT s.student_id, s.first_name, s.last_name FROM students s LEFT JOIN enrollments e ON s.student_id = e.student_id WHERE e.enrollment_id IS NULL;',
    'SELECT s.student_id, s.first_name, s.last_name FROM students s LEFT JOIN enrollments e ON s.student_id = e.student_id WHERE e.enrollment_id IS NULL;',
    "Left join students to enrollments and keep students lacking any enrollment record.",
    "Joining students to enrollments with a LEFT JOIN followed by WHERE e.enrollment_id IS NULL forms an anti-join that catches students who have zero enrollment rows. Because INNER JOIN discards unmatched students before WHERE runs, switching join types is the most common mistake on anti-join questions. You can also express this cleanly with WHERE NOT EXISTS checking enrollments for s.student_id.");

  addQ('Accounts Without Any Transactions', 'Medium', 'LEFT & Outer Joins', 'fintech_banking',
    'Find bank accounts that have never had any transactions recorded.',
    ['account_id', 'customer_name'], false,
    'SELECT a.account_id, a.customer_name FROM accounts a LEFT JOIN transactions t ON a.account_id = t.account_id WHERE t.txn_id IS NULL;',
    'SELECT a.account_id, a.customer_name FROM accounts a LEFT JOIN transactions t ON a.account_id = t.account_id WHERE t.txn_id IS NULL;',
    "Left join accounts to transactions and filter for null transaction keys.",
    "A LEFT JOIN from accounts to transactions on account_id keeps dormant bank accounts alongside active ones, and WHERE t.txn_id IS NULL filters strictly to accounts with zero recorded activity. Remember to test the transaction table's primary key (t.txn_id) rather than an optional column like t.merchant_id, which is legitimately NULL on non-merchant transfers. NOT EXISTS against transactions is an equivalent alternative.");

  addQ('Merchants Without Any Sales', 'Medium', 'LEFT & Outer Joins', 'fintech_banking',
    'Find merchants that have never been associated with any transaction.',
    ['merchant_id', 'merchant_name'], false,
    'SELECT m.merchant_id, m.merchant_name FROM merchants m LEFT JOIN transactions t ON m.merchant_id = t.merchant_id WHERE t.txn_id IS NULL;',
    'SELECT m.merchant_id, m.merchant_name FROM merchants m LEFT JOIN transactions t ON m.merchant_id = t.merchant_id WHERE t.txn_id IS NULL;',
    "Left join merchants to transactions on merchant_id and filter where no transaction matched.",
    "Starting from merchants and left-joining transactions on merchant_id lets unmatched vendors appear with NULL transaction fields so WHERE t.txn_id IS NULL detects zero-sale merchants. Notice that transactions with NULL merchant_id never match any merchant row, making this anti-join clean and unambiguous. By contrast, a NOT IN subquery selecting t.merchant_id from transactions would silently fail to match anything unless NULL merchant_ids were filtered out first.");

  addQ('Movies Without Any User Ratings', 'Medium', 'LEFT & Outer Joins', 'cinema_streaming',
    'Find movies in our catalog that have not received any user ratings.',
    ['movie_id', 'title'], false,
    'SELECT m.movie_id, m.title FROM movies m LEFT JOIN ratings r ON m.movie_id = r.movie_id WHERE r.rating_id IS NULL;',
    'SELECT m.movie_id, m.title FROM movies m LEFT JOIN ratings r ON m.movie_id = r.movie_id WHERE r.rating_id IS NULL;',
    "Left join movies to ratings and keep films whose rating primary key is null.",
    "A LEFT JOIN from movies to ratings retains unrated films with NULL rating attributes, allowing WHERE r.rating_id IS NULL to isolate movies without any audience scores. Testing r.rating_id IS NULL instead of r.score IS NULL guarantees you are detecting absent rows rather than empty score fields. Alternatively, a correlated NOT EXISTS subquery on ratings handles the same logic concisely.");

  addQ('Actors Not Cast in Any Movies', 'Medium', 'LEFT & Outer Joins', 'cinema_streaming',
    'Find actors in the database who are not listed in movie_cast for any movie.',
    ['actor_id', 'actor_name'], false,
    'SELECT a.actor_id, a.actor_name FROM actors a LEFT JOIN movie_cast mc ON a.actor_id = mc.actor_id WHERE mc.movie_id IS NULL;',
    'SELECT a.actor_id, a.actor_name FROM actors a LEFT JOIN movie_cast mc ON a.actor_id = mc.actor_id WHERE mc.movie_id IS NULL;',
    "Left join actors to movie_cast and filter for rows with no cast match.",
    "Using a LEFT JOIN from actors to the movie_cast junction table ensures uncast actors remain visible with NULL movie_id values, which WHERE mc.movie_id IS NULL isolates. This anti-join pattern handles many-to-many tables cleanly without needing to touch the movies table at all. A frequent mistake is joining actors -> movie_cast -> movies with inner joins, which removes the very actors you want to find.");

  addQ('Authors with No Books in Catalog', 'Medium', 'LEFT & Outer Joins', 'library_system',
    'Find authors who have zero registered books in the library catalog.',
    ['author_id', 'author_name'], false,
    'SELECT a.author_id, a.author_name FROM authors a LEFT JOIN books b ON a.author_id = b.author_id WHERE b.book_id IS NULL;',
    'SELECT a.author_id, a.author_name FROM authors a LEFT JOIN books b ON a.author_id = b.author_id WHERE b.book_id IS NULL;',
    "Left join authors to books and filter for missing book IDs.",
    "Joining authors to books via LEFT JOIN on author_id preserves authors who currently have zero cataloged titles, and WHERE b.book_id IS NULL filters down to those unmatched authors. Remember not to put any conditions on books that reject NULLs when building anti-joins, and test the primary key b.book_id with IS NULL. A NOT EXISTS subquery on books is a solid alternative.");

  addQ('Members with No Borrowing History', 'Medium', 'LEFT & Outer Joins', 'library_system',
    'Find library members who have never checked out any book.',
    ['member_id', 'name'], false,
    'SELECT m.member_id, m.name FROM members m LEFT JOIN book_loans bl ON m.member_id = bl.member_id WHERE bl.loan_id IS NULL;',
    'SELECT m.member_id, m.name FROM members m LEFT JOIN book_loans bl ON m.member_id = bl.member_id WHERE bl.loan_id IS NULL;',
    "Left join members to book_loans and isolate records where loan_id is null.",
    "A LEFT JOIN from members to book_loans keeps library patrons who have never checked out a book, and WHERE bl.loan_id IS NULL selects only those unmatched members. Watch out for testing bl.return_date IS NULL by mistake—that catches active unreturned checkouts rather than zero borrowing history. A correlated NOT EXISTS subquery checking book_loans avoids any confusion over loan date columns.");

  addQ('Users with No Telemetry Events', 'Medium', 'LEFT & Outer Joins', 'saas_analytics',
    'Find SaaS users who have logged zero event records.',
    ['user_id', 'email'], false,
    'SELECT u.user_id, u.email FROM users u LEFT JOIN events e ON u.user_id = e.user_id WHERE e.event_id IS NULL;',
    'SELECT u.user_id, u.email FROM users u LEFT JOIN events e ON u.user_id = e.user_id WHERE e.event_id IS NULL;',
    "Left join users to events and filter for rows with no matching event ID.",
    "Pairing users with events through a LEFT JOIN and filtering WHERE e.event_id IS NULL finds registered users who have logged zero telemetry events. Checking e.event_id IS NULL ensures you only catch completely inactive accounts rather than events missing optional properties. Using NOT IN without excluding NULLs or mistakenly writing an INNER JOIN are common errors to avoid.");

  addQ('Warehouses with No Outbound Shipments', 'Medium', 'LEFT & Outer Joins', 'logistics_supply',
    'Find warehouses that have dispatched zero shipments.',
    ['warehouse_id', 'name'], false,
    'SELECT w.warehouse_id, w.name FROM warehouses w LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id WHERE s.shipment_id IS NULL;',
    'SELECT w.warehouse_id, w.name FROM warehouses w LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id WHERE s.shipment_id IS NULL;',
    "Left join warehouses to shipments using origin_warehouse_id and keep rows with null shipment IDs.",
    "Joining warehouses to shipments via LEFT JOIN on w.warehouse_id = s.origin_warehouse_id preserves idle hubs, while WHERE s.shipment_id IS NULL identifies warehouses with zero outbound shipments. Paying attention to the foreign-key name (origin_warehouse_id rather than warehouse_id) prevents join syntax errors. Using NOT EXISTS against shipments.origin_warehouse_id provides an equivalent anti-join alternative.");

  addQ('Suppliers with No Stored Inventory', 'Medium', 'LEFT & Outer Joins', 'logistics_supply',
    'Find suppliers who currently have no items stored in any warehouse inventory.',
    ['supplier_id', 'supplier_name'], false,
    'SELECT s.supplier_id, s.supplier_name FROM suppliers s LEFT JOIN inventory i ON s.supplier_id = i.supplier_id WHERE i.inv_id IS NULL;',
    'SELECT s.supplier_id, s.supplier_name FROM suppliers s LEFT JOIN inventory i ON s.supplier_id = i.supplier_id WHERE i.inv_id IS NULL;',
    "Left join suppliers to inventory and filter for rows with no inventory primary key.",
    "A LEFT JOIN from suppliers to inventory on supplier_id preserves vendors without active stock, and WHERE i.inv_id IS NULL surfaces suppliers that have zero inventory rows across all warehouses. Testing i.inv_id IS NULL reliably identifies missing matches without depending on quantity values. An equivalent alternative uses NOT EXISTS over inventory filtered by i.supplier_id = s.supplier_id.");

  // ==========================================
  // TOPIC 8: Subqueries & EXISTS (18)
  // ==========================================
  addQ('Employees Earning Above Department Average', 'Medium', 'Subqueries & EXISTS', 'company_hr',
    'Find first_name, last_name, and salary of employees who earn strictly more than the average salary of their own department.',
    ['first_name', 'last_name', 'salary'], false,
    'SELECT e.first_name, e.last_name, e.salary FROM employees e WHERE e.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id);',
    'SELECT e.first_name, e.last_name, e.salary FROM employees e WHERE e.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id);',
    "Compare each employee's salary against a correlated subquery computing the average salary for that employee's department.",
    "A correlated subquery inside the WHERE clause computes AVG(e2.salary) for the outer employee's specific e.dept_id on each row, allowing direct comparison against departmental peers. Using distinct table aliases (e and e2) prevents the inner query from referencing the wrong scope and collapsing the correlation into a global average. Alternatively, a CTE with AVG(salary) OVER (PARTITION BY dept_id) solves this in a single pass with window functions.");

  addQ('Employees in Top Funded Department', 'Medium', 'Subqueries & EXISTS', 'company_hr',
    'Find the employees who work in the department with the single highest budget.',
    ['first_name', 'last_name', 'salary'], false,
    'SELECT first_name, last_name, salary FROM employees WHERE dept_id = (SELECT dept_id FROM departments ORDER BY budget DESC LIMIT 1);',
    'SELECT first_name, last_name, salary FROM employees WHERE dept_id = (SELECT dept_id FROM departments ORDER BY budget DESC LIMIT 1);',
    "Find the dept_id of the highest-budget department with a scalar subquery, then filter employees by that department.",
    "A scalar subquery orders departments by budget descending with LIMIT 1 to return the single top-funded dept_id, which feeds the outer WHERE dept_id = (...) filter on employees. Because the scalar subquery returns one value, an equality operator works cleanly without needing a join. A common mistake is returning multiple columns from the subquery or omitting LIMIT 1; if tied top budgets should all qualify, use IN with a MAX(budget) filter instead.");

  addQ('Departments with at Least One Project Assigned', 'Medium', 'Subqueries & EXISTS', 'company_hr',
    'Select department names that have at least one project using an EXISTS clause.',
    ['dept_name'], false,
    'SELECT d.dept_name FROM departments d WHERE EXISTS (SELECT 1 FROM projects p WHERE p.dept_id = d.dept_id);',
    'SELECT d.dept_name FROM departments d WHERE EXISTS (SELECT 1 FROM projects p WHERE p.dept_id = d.dept_id);',
    "Check each department row against projects using a correlated EXISTS semi-join.",
    "The correlated EXISTS subquery tests whether at least one row in projects matches the outer department's dept_id, returning TRUE as soon as the first project is found. Unlike an inner join between departments and projects, EXISTS acts as a semi-join and never duplicates department rows when a department owns multiple projects. Forgetting the correlation predicate inside EXISTS is a common mistake that makes the condition true for every department whenever any project exists.");

  addQ('Products More Expensive than Average', 'Medium', 'Subqueries & EXISTS', 'ecommerce',
    'Find products whose price is greater than the overall catalog average price.',
    ['name', 'price'], false,
    'SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);',
    'SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);',
    "Compare each product price against a scalar subquery calculating the overall average price.",
    "Because SQL forbids aggregate functions directly inside WHERE (such as WHERE price > AVG(price)), a scalar subquery computes the catalog-wide AVG(price) independently so each product's price can be compared against it. This decouples row filtering from global aggregation cleanly in one query. Alternatively, you could compute AVG(price) OVER () in a CTE and filter in the outer WHERE clause.");

  addQ('Customers Who Bought Computers', 'Medium', 'Subqueries & EXISTS', 'ecommerce',
    'Find customers who ordered at least one product in category 2 (Computers).',
    ['customer_id', 'first_name'], false,
    'SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2);',
    'SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2);',
    "Filter customers with an IN subquery joining orders, order_items, and products for category 2.",
    "Using IN with a multi-table subquery returns the set of customer_id values tied to orders containing products in category_id = 2, while keeping one row per matching customer. Filtering customers via IN avoids the duplicate customer rows you would get from joining customers directly to multiple matching line items without DISTINCT. A correlated EXISTS subquery checking the same join path is an equally effective alternative.");

  addQ('Customers with Multiple Reviews', 'Medium', 'Subqueries & EXISTS', 'ecommerce',
    'Find customers who have written more than 1 review using a subquery.',
    ['customer_id', 'first_name'], false,
    'SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT customer_id FROM reviews GROUP BY customer_id HAVING COUNT(*) > 1);',
    'SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT customer_id FROM reviews GROUP BY customer_id HAVING COUNT(*) > 1);',
    "Use an IN subquery over reviews grouped by customer_id with a HAVING count filter.",
    "The inner subquery groups reviews by customer_id and applies HAVING COUNT(*) > 1 to isolate repeat reviewers, feeding those IDs into the outer WHERE customer_id IN (...) check. Separating the aggregation into a subquery keeps the outer customer projection simple without needing GROUP BY on customer columns. Alternatively, joining customers to reviews, grouping by customer_id and first_name, and applying HAVING works as well.");

  addQ('Students with Above Average Scores in CS101', 'Medium', 'Subqueries & EXISTS', 'university',
    'Find students who scored higher than the average score for course 101.',
    ['student_id', 'grade_score'], false,
    'SELECT student_id, grade_score FROM enrollments WHERE course_id = 101 AND grade_score > (SELECT AVG(grade_score) FROM enrollments WHERE course_id = 101);',
    'SELECT student_id, grade_score FROM enrollments WHERE course_id = 101 AND grade_score > (SELECT AVG(grade_score) FROM enrollments WHERE course_id = 101);',
    "Filter enrollments to course 101 and compare grade_score against a scalar subquery computing course 101's average score.",
    "Combining course_id = 101 in both the outer WHERE clause and the scalar AVG(grade_score) subquery ensures students in course 101 are compared specifically against their own classmates' average. Omitting the course_id = 101 filter inside the subquery is a frequent mistake that compares course 101 scores against the university-wide mean across all courses. You could also filter course 101 in a CTE and apply AVG(grade_score) OVER ().");

  addQ('Courses with Grade C or Lower', 'Medium', 'Subqueries & EXISTS', 'university',
    "Find course titles that have at least one enrollment with letter_grade 'C', 'D', or 'F' using EXISTS.",
    ['title'], false,
    "SELECT c.title FROM courses c WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id AND e.letter_grade IN ('C', 'D', 'F'));",
    "SELECT c.title FROM courses c WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id AND e.letter_grade IN ('C', 'D', 'F'));",
    "Use a correlated EXISTS subquery on enrollments matching course_id and filtering letter_grade for C, D, or F.",
    "A correlated EXISTS semi-join tests whether each course has at least one enrollment whose letter_grade falls in ('C', 'D', 'F'), avoiding duplicate course titles when several students earn low grades. Remembering to correlate e.course_id = c.course_id is crucial so the subquery inspects only the current course rather than the entire table. Using INNER JOIN without DISTINCT would repeat course titles multiple times.");

  addQ('Professors Earning Above Average Salary', 'Medium', 'Subqueries & EXISTS', 'university',
    'Find professors whose salary is greater than the average salary of all professors.',
    ['name', 'salary'], false,
    'SELECT name, salary FROM professors WHERE salary > (SELECT AVG(salary) FROM professors);',
    'SELECT name, salary FROM professors WHERE salary > (SELECT AVG(salary) FROM professors);',
    "Compare each professor's salary to a scalar subquery that computes the overall mean professor salary.",
    "A scalar subquery calculates AVG(salary) across the professors table once and supplies that single threshold to the outer WHERE clause so above-average earners are selected. Placing AVG(salary) directly in WHERE without a subquery fails with a misuse-of-aggregate error because WHERE runs before aggregation. A CTE using AVG(salary) OVER () is an alternative way to attach the mean salary to each row before filtering.");

  addQ('Accounts with Above Average Balances', 'Medium', 'Subqueries & EXISTS', 'fintech_banking',
    'Find accounts whose balance is strictly greater than the overall average balance of all accounts.',
    ['customer_name', 'balance'], false,
    'SELECT customer_name, balance FROM accounts WHERE balance > (SELECT AVG(balance) FROM accounts);',
    'SELECT customer_name, balance FROM accounts WHERE balance > (SELECT AVG(balance) FROM accounts);',
    "Filter accounts whose balance exceeds a scalar subquery returning the average account balance.",
    "This query uses a non-correlated scalar subquery to compute the institution-wide AVG(balance) across all accounts and filters outer rows strictly above that figure. Because the inner query takes no outer alias reference, SQLite evaluates the global average once before scanning accounts. Be careful not to use >= when the prompt specifies strictly greater, and remember aggregates cannot appear directly in WHERE without a subquery or CTE.");

  addQ('Merchants with Single Transaction Exceeding 1000', 'Medium', 'Subqueries & EXISTS', 'fintech_banking',
    'Find merchant names that have processed at least one transaction over $1,000 using EXISTS.',
    ['merchant_name'], false,
    'SELECT m.merchant_name FROM merchants m WHERE EXISTS (SELECT 1 FROM transactions t WHERE t.merchant_id = m.merchant_id AND t.amount > 1000);',
    'SELECT m.merchant_name FROM merchants m WHERE EXISTS (SELECT 1 FROM transactions t WHERE t.merchant_id = m.merchant_id AND t.amount > 1000);',
    "Use a correlated EXISTS subquery on transactions checking matching merchant_id and amount over 1000.",
    "Checking WHERE EXISTS against transactions correlated on t.merchant_id = m.merchant_id and t.amount > 1000 identifies qualifying merchants without duplicating merchants that processed multiple large charges. EXISTS also short-circuits on the first matching transaction, making it well suited for semi-join existence checks. Joining merchants and transactions directly without DISTINCT or GROUP BY would return a merchant name once per qualifying transaction.");

  addQ('Movies with Rating Score Higher Than Inception', 'Medium', 'Subqueries & EXISTS', 'cinema_streaming',
    'Find all movies whose average rating score is higher than the average score of Inception (movie_id = 1).',
    ['movie_id'], false,
    'SELECT movie_id FROM ratings GROUP BY movie_id HAVING AVG(score) > (SELECT AVG(score) FROM ratings WHERE movie_id = 1);',
    'SELECT movie_id FROM ratings GROUP BY movie_id HAVING AVG(score) > (SELECT AVG(score) FROM ratings WHERE movie_id = 1);',
    "Group ratings by movie_id and compare each movie's average score in HAVING against a scalar subquery for movie_id 1.",
    "Grouping ratings by movie_id enables HAVING AVG(score) > (...) to compare each film's mean score against a scalar subquery computing the average score for movie_id = 1. Placing the scalar subquery inside HAVING works because HAVING evaluates once per group after aggregation. A common mistake is putting AVG(score) inside WHERE, or forgetting to include movie_id = 1 inside the subquery so it compares against the global average across all movies.");

  addQ('Actors Cast in Christopher Nolan Film', 'Medium', 'Subqueries & EXISTS', 'cinema_streaming',
    'Find actor names who appeared in movie_id 1 (Inception) using an IN subquery.',
    ['actor_name'], false,
    'SELECT actor_name FROM actors WHERE actor_id IN (SELECT actor_id FROM movie_cast WHERE movie_id = 1);',
    'SELECT actor_name FROM actors WHERE actor_id IN (SELECT actor_id FROM movie_cast WHERE movie_id = 1);',
    "Filter actors with an IN subquery that selects actor_id values from movie_cast for movie_id 1.",
    "An IN subquery fetches the set of actor_id values linked to movie_id = 1 in movie_cast, and the outer query matches those IDs against actors to return each actor's name. Using IN avoids needing DISTINCT if an actor ever held multiple character roles in the same film, unlike a direct join. A correlated EXISTS subquery or an INNER JOIN with DISTINCT are clean alternatives.");

  addQ('Books with More Pages than Clean Code', 'Medium', 'Subqueries & EXISTS', 'library_system',
    'Find titles of books that have more pages than Clean Code (book_id = 105).',
    ['title', 'pages'], false,
    'SELECT title, pages FROM books WHERE pages > (SELECT pages FROM books WHERE book_id = 105);',
    'SELECT title, pages FROM books WHERE pages > (SELECT pages FROM books WHERE book_id = 105);',
    "Compare each book's page count against a scalar subquery that looks up the pages column for book_id 105.",
    "A single-row scalar subquery retrieves the page count for Clean Code (book_id = 105) so the outer query can filter all books whose pages strictly exceed that threshold. Using a scalar subquery avoids hardcoding a magic number and stays accurate if the catalog changes. A self-join against books filtered to book_id = 105 works as an alternative, while returning multiple columns or rows from the subquery would cause an error.");

  addQ('Members Currently Borrowing Books', 'Medium', 'Subqueries & EXISTS', 'library_system',
    'Find names of members who have at least one currently active unreturned book loan using EXISTS.',
    ['name'], false,
    'SELECT m.name FROM members m WHERE EXISTS (SELECT 1 FROM book_loans bl WHERE bl.member_id = m.member_id AND bl.return_date IS NULL);',
    'SELECT m.name FROM members m WHERE EXISTS (SELECT 1 FROM book_loans bl WHERE bl.member_id = m.member_id AND bl.return_date IS NULL);',
    "Check each member with a correlated EXISTS subquery on book_loans matching member_id where return_date is null.",
    "A correlated EXISTS semi-join tests whether each member has at least one row in book_loans with return_date IS NULL, returning matching member names without duplicating patrons who currently have multiple books checked out. Remember to test return_date with IS NULL rather than = NULL, and correlate bl.member_id = m.member_id inside the subquery. Joining members directly to book_loans requires DISTINCT to avoid repeat rows.");

  addQ('Users Who Subscribed to Enterprise Plan', 'Medium', 'Subqueries & EXISTS', 'saas_analytics',
    'Find user emails for users who have or had an Enterprise subscription using an IN subquery.',
    ['email'], false,
    "SELECT email FROM users WHERE user_id IN (SELECT user_id FROM subscriptions WHERE plan_name = 'Enterprise');",
    "SELECT email FROM users WHERE user_id IN (SELECT user_id FROM subscriptions WHERE plan_name = 'Enterprise');",
    "Use an IN subquery over subscriptions filtered to the Enterprise plan name to match user emails.",
    "The IN subquery gathers user_id values from subscriptions where plan_name = 'Enterprise', letting the outer query return each matching user's email once even if they renewed or held multiple Enterprise records. Filtering via IN or EXISTS prevents duplicate rows that an ungrouped inner join between users and subscriptions can introduce. Be sure to select user_id—not subscription_id—inside the subquery so the keys match.");

  addQ('Warehouses Storing More Than 10000 Units of any Item', 'Medium', 'Subqueries & EXISTS', 'logistics_supply',
    'Find warehouse names that store any single inventory item with quantity_on_hand > 10000 using EXISTS.',
    ['name'], false,
    'SELECT w.name FROM warehouses w WHERE EXISTS (SELECT 1 FROM inventory i WHERE i.warehouse_id = w.warehouse_id AND i.quantity_on_hand > 10000);',
    'SELECT w.name FROM warehouses w WHERE EXISTS (SELECT 1 FROM inventory i WHERE i.warehouse_id = w.warehouse_id AND i.quantity_on_hand > 10000);',
    "Use a correlated EXISTS subquery on inventory matching warehouse_id and checking for quantities above 10000.",
    "A correlated EXISTS subquery checks whether any inventory row for the outer warehouse has quantity_on_hand > 10000 and stops scanning as soon as one qualifying SKU is found. That semi-join behavior guarantees each qualifying warehouse appears once regardless of how many high-stock items it holds. Joining warehouses directly to inventory without DISTINCT would emit the same warehouse name multiple times.");

  addQ('Suppliers of Below Reorder Inventory', 'Medium', 'Subqueries & EXISTS', 'logistics_supply',
    'Find suppliers who supply any item that is currently at or below its reorder level.',
    ['supplier_name'], false,
    'SELECT supplier_name FROM suppliers WHERE supplier_id IN (SELECT supplier_id FROM inventory WHERE quantity_on_hand <= reorder_level);',
    'SELECT supplier_name FROM suppliers WHERE supplier_id IN (SELECT supplier_id FROM inventory WHERE quantity_on_hand <= reorder_level);',
    "Match supplier_id against an IN subquery over inventory items at or below reorder_level.",
    "Using IN with a subquery over inventory where quantity_on_hand <= reorder_level returns all supplier_id values that supply at least one depleted SKU, cleanly feeding the outer filter on suppliers. Note that <= includes items sitting exactly on their reorder_level as well as strictly below it; using < instead is a common off-by-one mistake. A correlated EXISTS check on inventory produces the same deduplicated supplier list.");

  // ==========================================
  // TOPIC 9: Common Table Expressions (18)
  // ==========================================
  addQ('Department Payroll CTE', 'Medium', 'Common Table Expressions', 'company_hr',
    'Use a CTE named DeptPay to calculate total payroll per department, then join with departments to display dept_name and total_payroll.',
    ['dept_name', 'total_payroll'], false,
    'WITH DeptPay AS (SELECT dept_id, SUM(salary) AS total_payroll FROM employees GROUP BY dept_id) SELECT d.dept_name, dp.total_payroll FROM departments d JOIN DeptPay dp ON d.dept_id = dp.dept_id;',
    'WITH DeptPay AS (SELECT dept_id, SUM(salary) AS total_payroll FROM employees GROUP BY dept_id) SELECT d.dept_name, dp.total_payroll FROM departments d JOIN DeptPay dp ON d.dept_id = dp.dept_id;',
    "Compute summed salary per dept_id inside a CTE named DeptPay, then join it with departments.",
    "Defining a CTE named DeptPay isolates the GROUP BY dept_id aggregation over employees before the main query joins DeptPay to departments on dept_id to look up dept_name. Pre-aggregating inside a CTE keeps the outer join 1-to-1 and avoids grouping by extra department metadata columns. Note that an INNER JOIN omits departments without employees; switching to LEFT JOIN with COALESCE would include zero-payroll departments.");

  addQ('Top Earner per Department CTE', 'Medium', 'Common Table Expressions', 'company_hr',
    'Using a CTE, find the max salary per department, then return the employee names who earn that max salary.',
    ['first_name', 'last_name', 'salary', 'dept_id'], false,
    'WITH MaxSalaries AS (SELECT dept_id, MAX(salary) AS max_sal FROM employees GROUP BY dept_id) SELECT e.first_name, e.last_name, e.salary, e.dept_id FROM employees e JOIN MaxSalaries ms ON e.dept_id = ms.dept_id AND e.salary = ms.max_sal;',
    'WITH MaxSalaries AS (SELECT dept_id, MAX(salary) AS max_sal FROM employees GROUP BY dept_id) SELECT e.first_name, e.last_name, e.salary, e.dept_id FROM employees e JOIN MaxSalaries ms ON e.dept_id = ms.dept_id AND e.salary = ms.max_sal;',
    "Compute the maximum salary per department in a CTE, then join back to employees on both dept_id and salary.",
    "First, a CTE groups employees by dept_id to find MAX(salary) per department, resolving the group-wise maximum separately from employee attributes. Joining employees back to that CTE on both dept_id and matching salary retrieves the full employee rows for top earners—including ties if two employees share the maximum pay. Joining solely on salary without dept_id is a common bug that pulls lower-paid employees from another department if their salary matches a smaller department's max.");

  addQ('Recursive Number Series 1 to 5', 'Medium', 'Common Table Expressions', 'company_hr',
    'Use a recursive CTE named numbers to generate numbers from 1 to 5.',
    ['n'], true,
    'WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 5) SELECT n FROM numbers;',
    'WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 5) SELECT n FROM numbers;',
    "Define a WITH RECURSIVE CTE starting with 1 as the anchor member and incrementing by 1 while below 5.",
    "A recursive CTE uses WITH RECURSIVE with an anchor query (SELECT 1) combined via UNION ALL with a recursive step that increments n by 1 until the termination condition (WHERE n < 5) stops recursion. Checking WHERE n < 5 rather than <= 5 is critical because the recursive term runs on n = 4 to emit 5 and stops when n = 5. Omitting the termination condition creates an infinite loop, while UNION instead of UNION ALL adds unnecessary deduplication overhead.");

  addQ('Customer Order Metrics CTE', 'Medium', 'Common Table Expressions', 'ecommerce',
    'Using a CTE named CustStats, compute total spend and order count per customer, and list customer_id, order_count, and total_spend for customers with > 1 order.',
    ['customer_id', 'order_count', 'total_spend'], false,
    'WITH CustStats AS (SELECT customer_id, COUNT(*) AS order_count, SUM(total_amount) AS total_spend FROM orders GROUP BY customer_id) SELECT customer_id, order_count, total_spend FROM CustStats WHERE order_count > 1;',
    'WITH CustStats AS (SELECT customer_id, COUNT(*) AS order_count, SUM(total_amount) AS total_spend FROM orders GROUP BY customer_id) SELECT customer_id, order_count, total_spend FROM CustStats WHERE order_count > 1;',
    "Aggregate order_count and total_spend per customer inside a CustStats CTE, then filter order_count in the outer WHERE clause.",
    "Encapsulating GROUP BY customer_id inside the CustStats CTE lets the outer query filter order_count > 1 with a straightforward WHERE clause instead of repeating COUNT(*) inside HAVING. Separating aggregation from downstream filtering makes multi-metric queries easier to read and extend. You could write this without a CTE using HAVING COUNT(*) > 1, though the CTE pattern shines when later steps reuse the aggregated columns.");

  addQ('Product Profit Margin CTE', 'Medium', 'Common Table Expressions', 'ecommerce',
    'Use a CTE to calculate profit (price minus cost) for each active product, then select name and profit for products with profit above 300.',
    ['name', 'profit'], false,
    'WITH ProductProfits AS (SELECT name, (price - cost) AS profit FROM products WHERE is_active = 1) SELECT name, profit FROM ProductProfits WHERE profit > 300;',
    'WITH ProductProfits AS (SELECT name, (price - cost) AS profit FROM products WHERE is_active = 1) SELECT name, profit FROM ProductProfits WHERE profit > 300;',
    "Filter active products and compute profit inside a CTE, then filter on profit in the outer query.",
    "Computing (price - cost) AS profit for rows where is_active = 1 inside a CTE lets the outer query filter WHERE profit > 300 by column alias rather than repeating the arithmetic expression. In standard SQL and SQLite, column aliases declared in a SELECT list cannot always be referenced in the same query block's WHERE clause, so a CTE resolves that scoping limit cleanly. Forgetting is_active = 1 in the CTE is a common mistake that leaks discontinued products.");

  addQ('Order Item Revenue CTE', 'Medium', 'Common Table Expressions', 'ecommerce',
    'Using a CTE, calculate total revenue (sum of quantity times unit_price) for each product sold, then return product_id and total_revenue.',
    ['product_id', 'total_revenue'], false,
    'WITH ItemRev AS (SELECT product_id, SUM(quantity * unit_price) AS total_revenue FROM order_items GROUP BY product_id) SELECT product_id, total_revenue FROM ItemRev;',
    'WITH ItemRev AS (SELECT product_id, SUM(quantity * unit_price) AS total_revenue FROM order_items GROUP BY product_id) SELECT product_id, total_revenue FROM ItemRev;',
    "Group order_items by product_id inside a CTE to sum quantity times unit_price, then query the CTE for product_id and total_revenue.",
    "Grouping order_items by product_id inside a CTE named ItemRev aggregates SUM(quantity * unit_price) as total_revenue before projecting the columns in the outer SELECT. Structuring revenue calculations in a CTE makes it straightforward to join products or apply revenue ranking in a later step. A common error is multiplying SUM(quantity) * SUM(unit_price) instead of summing the row-level product inside SUM().");

  addQ('Student Average GPA CTE', 'Medium', 'Common Table Expressions', 'university',
    'Create a CTE StudentAvg that calculates the average grade_score for each student_id, then select student_id and avg_score for students with avg_score >= 90.',
    ['student_id', 'avg_score'], false,
    'WITH StudentAvg AS (SELECT student_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY student_id) SELECT student_id, avg_score FROM StudentAvg WHERE avg_score >= 90;',
    'WITH StudentAvg AS (SELECT student_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY student_id) SELECT student_id, avg_score FROM StudentAvg WHERE avg_score >= 90;',
    "Calculate average grade_score per student_id in a StudentAvg CTE, then filter the outer query for scores of at least 90.",
    "Aggregating AVG(grade_score) per student_id inside the StudentAvg CTE exposes avg_score as a regular column that the outer WHERE clause can filter with >= 90. This pattern mirrors writing GROUP BY student_id HAVING AVG(grade_score) >= 90 directly, while keeping the filter condition concise and readable. Watch out for using strictly > instead of >= when threshold 90 should be included.");

  addQ('Course Enrollment Counts CTE', 'Medium', 'Common Table Expressions', 'university',
    'Using a CTE named CourseEnrollment, count enrollments per course, then join with courses to display course_code, title, and enroll_count.',
    ['course_code', 'title', 'enroll_count'], false,
    'WITH CourseEnrollment AS (SELECT course_id, COUNT(*) AS enroll_count FROM enrollments GROUP BY course_id) SELECT c.course_code, c.title, ce.enroll_count FROM courses c JOIN CourseEnrollment ce ON c.course_id = ce.course_id;',
    'WITH CourseEnrollment AS (SELECT course_id, COUNT(*) AS enroll_count FROM enrollments GROUP BY course_id) SELECT c.course_code, c.title, ce.enroll_count FROM courses c JOIN CourseEnrollment ce ON c.course_id = ce.course_id;',
    "Count enrollments per course_id inside a CourseEnrollment CTE, then join that CTE with courses.",
    "Counting enrollments per course_id inside the CourseEnrollment CTE aggregates the many-side table first before joining 1-to-1 with courses to attach course_code and title. Aggregating prior to joining avoids repeating course metadata columns inside GROUP BY and keeps the final SELECT clean. Keep in mind that an INNER JOIN drops courses with zero enrollments; a LEFT JOIN from courses to CourseEnrollment would preserve them.");

  addQ('Account Total Debits CTE', 'Medium', 'Common Table Expressions', 'fintech_banking',
    'Using a CTE named DebitStats, calculate total debits per account_id, then join with accounts to return customer_name and total_debits.',
    ['customer_name', 'total_debits'], false,
    "WITH DebitStats AS (SELECT account_id, SUM(amount) AS total_debits FROM transactions WHERE txn_type = 'Debit' GROUP BY account_id) SELECT a.customer_name, ds.total_debits FROM accounts a JOIN DebitStats ds ON a.account_id = ds.account_id;",
    "WITH DebitStats AS (SELECT account_id, SUM(amount) AS total_debits FROM transactions WHERE txn_type = 'Debit' GROUP BY account_id) SELECT a.customer_name, ds.total_debits FROM accounts a JOIN DebitStats ds ON a.account_id = ds.account_id;",
    "Filter transactions for Debit entries and sum amounts per account_id inside a DebitStats CTE, then join to accounts.",
    "Filtering WHERE txn_type = 'Debit' and grouping by account_id inside DebitStats isolates spending totals before joining with accounts to display customer_name and total_debits. Filtering txn_type inside the CTE keeps credit deposits out of debit totals without complicating the outer join. Note that accounts with zero debit transactions are omitted by an INNER JOIN; use a LEFT JOIN with COALESCE if zero-debit accounts must also appear.");

  addQ('High Volume Merchants CTE', 'Medium', 'Common Table Expressions', 'fintech_banking',
    'Using a CTE, find merchants with total transaction sum exceeding $1,000, then display merchant_name and total_amount.',
    ['merchant_name', 'total_amount'], false,
    'WITH MerchTotals AS (SELECT merchant_id, SUM(amount) AS total_amount FROM transactions WHERE merchant_id IS NOT NULL GROUP BY merchant_id HAVING SUM(amount) > 1000) SELECT m.merchant_name, mt.total_amount FROM merchants m JOIN MerchTotals mt ON m.merchant_id = mt.merchant_id;',
    'WITH MerchTotals AS (SELECT merchant_id, SUM(amount) AS total_amount FROM transactions WHERE merchant_id IS NOT NULL GROUP BY merchant_id HAVING SUM(amount) > 1000) SELECT m.merchant_name, mt.total_amount FROM merchants m JOIN MerchTotals mt ON m.merchant_id = mt.merchant_id;',
    "Exclude null merchant_ids and filter high-volume merchants in a CTE, then join with merchants for their names.",
    "Inside the CTE, filtering WHERE merchant_id IS NOT NULL removes non-merchant transfers before grouping by merchant_id and applying HAVING SUM(amount) > 1000. Joining the resulting CTE to merchants on merchant_id retrieves merchant_name cleanly without having to group by merchant attributes. Alternatively, you could omit HAVING inside the CTE and filter total_amount > 1000 in the outer WHERE clause.");

  addQ('Movie Profitability Multiplier CTE', 'Medium', 'Common Table Expressions', 'cinema_streaming',
    'Using a CTE MovieProfit, calculate ROI (box_office_millions divided by budget_millions) for each movie, and return title and roi for movies with roi of at least 4.0.',
    ['title', 'roi'], false,
    'WITH MovieProfit AS (SELECT title, (box_office_millions / budget_millions) AS roi FROM movies) SELECT title, roi FROM MovieProfit WHERE roi >= 4.0;',
    'WITH MovieProfit AS (SELECT title, (box_office_millions / budget_millions) AS roi FROM movies) SELECT title, roi FROM MovieProfit WHERE roi >= 4.0;',
    "Compute the box office to budget ratio inside a MovieProfit CTE, then filter rows meeting the 4.0 threshold.",
    "Calculating box_office_millions / budget_millions AS roi inside the MovieProfit CTE defines the derived metric once so the outer WHERE clause can filter roi >= 4.0 cleanly without duplicating division expressions. Because both columns are stored as REAL values in this schema, division keeps fractional precision; on integer columns in SQLite, multiplying by 1.0 would be needed to avoid truncation.");

  addQ('Top Rated Film CTE', 'Medium', 'Common Table Expressions', 'cinema_streaming',
    'Using a CTE FilmRating, compute average score per movie_id, then return the movie title and avg_score for movies with avg_score >= 9.0.',
    ['title', 'avg_score'], false,
    'WITH FilmRating AS (SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id) SELECT m.title, fr.avg_score FROM movies m JOIN FilmRating fr ON m.movie_id = fr.movie_id WHERE fr.avg_score >= 9.0;',
    'WITH FilmRating AS (SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id) SELECT m.title, fr.avg_score FROM movies m JOIN FilmRating fr ON m.movie_id = fr.movie_id WHERE fr.avg_score >= 9.0;',
    "Average rating scores per movie_id in a FilmRating CTE, then join to movies and keep rows meeting the 9.0 threshold.",
    "Computing AVG(score) grouped by movie_id inside FilmRating condenses individual ratings into one row per movie before joining movies to fetch title and filtering avg_score >= 9.0. Pre-aggregating ratings in a CTE avoids grouping by movie title columns in the main query. You could also filter HAVING AVG(score) >= 9.0 directly inside the CTE before joining movies so fewer rows enter the join.");

  addQ('Author Total Copies CTE', 'Medium', 'Common Table Expressions', 'library_system',
    'Using a CTE AuthorCopies, compute total physical copies per author_id, then join with authors to show author_name and total_copies.',
    ['author_name', 'total_copies'], false,
    'WITH AuthorCopies AS (SELECT author_id, SUM(copies_total) AS total_copies FROM books GROUP BY author_id) SELECT a.author_name, ac.total_copies FROM authors a JOIN AuthorCopies ac ON a.author_id = ac.author_id;',
    'WITH AuthorCopies AS (SELECT author_id, SUM(copies_total) AS total_copies FROM books GROUP BY author_id) SELECT a.author_name, ac.total_copies FROM authors a JOIN AuthorCopies ac ON a.author_id = ac.author_id;',
    "Sum copies_total grouped by author_id inside an AuthorCopies CTE, then join with authors.",
    "Grouping books by author_id inside the AuthorCopies CTE computes SUM(copies_total) per author before joining to authors on author_id to display author_name alongside total_copies. Pre-aggregating the child table prevents multiplying rows or duplicating author attributes in GROUP BY. Be careful not to use COUNT(*) instead of SUM(copies_total), which counts distinct titles rather than physical book copies.");

  addQ('Publisher Catalog Breadth CTE', 'Medium', 'Common Table Expressions', 'library_system',
    'Using a CTE, find publisher IDs that publish at least 2 distinct book titles, and return publisher_name and title_count.',
    ['publisher_name', 'title_count'], false,
    'WITH PubCounts AS (SELECT publisher_id, COUNT(*) AS title_count FROM books GROUP BY publisher_id HAVING COUNT(*) >= 2) SELECT p.publisher_name, pc.title_count FROM publishers p JOIN PubCounts pc ON p.publisher_id = pc.publisher_id;',
    'WITH PubCounts AS (SELECT publisher_id, COUNT(*) AS title_count FROM books GROUP BY publisher_id HAVING COUNT(*) >= 2) SELECT p.publisher_name, pc.title_count FROM publishers p JOIN PubCounts pc ON p.publisher_id = pc.publisher_id;',
    "Group books by publisher_id in a CTE keeping groups with at least two titles, then join to publishers.",
    "Grouping books by publisher_id with HAVING COUNT(*) >= 2 inside a CTE identifies publishers that meet the two-title threshold before joining publishers to resolve publisher_name. Filtering in the CTE ensures only qualifying publisher summaries are joined outward. Alternatively, you could join publishers and books first, group by publisher_id and publisher_name, and apply HAVING COUNT(b.book_id) >= 2.");

  addQ('User Event Activity CTE', 'Medium', 'Common Table Expressions', 'saas_analytics',
    'Using a CTE UserEvents, count events per user_id, then return user email and event_count for users with at least 3 events.',
    ['email', 'event_count'], false,
    'WITH UserEvents AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id HAVING COUNT(*) >= 3) SELECT u.email, ue.event_count FROM users u JOIN UserEvents ue ON u.user_id = ue.user_id;',
    'WITH UserEvents AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id HAVING COUNT(*) >= 3) SELECT u.email, ue.event_count FROM users u JOIN UserEvents ue ON u.user_id = ue.user_id;',
    "Count events per user_id in a UserEvents CTE with a minimum threshold of 3, then join to users.",
    "Counting rows per user_id inside the UserEvents CTE with HAVING COUNT(*) >= 3 narrows the dataset to active users before joining users to retrieve each user's email. Separating the event aggregation into a CTE keeps the user lookup clean and avoids grouping by user attributes. Watch out for using strictly > 3 instead of >= 3.");

  addQ('Active Paid Subscribers CTE', 'Medium', 'Common Table Expressions', 'saas_analytics',
    'Using a CTE PaidUsers, find users with an active Pro or Enterprise subscription, and return their email and plan_name.',
    ['email', 'plan_name'], false,
    "WITH PaidUsers AS (SELECT user_id, plan_name FROM subscriptions WHERE status = 'active' AND monthly_price > 0) SELECT u.email, pu.plan_name FROM users u JOIN PaidUsers pu ON u.user_id = pu.user_id;",
    "WITH PaidUsers AS (SELECT user_id, plan_name FROM subscriptions WHERE status = 'active' AND monthly_price > 0) SELECT u.email, pu.plan_name FROM users u JOIN PaidUsers pu ON u.user_id = pu.user_id;",
    "Select user_id and plan_name for active positive-price subscriptions inside a PaidUsers CTE, then join with users.",
    "Filtering subscriptions where status = 'active' AND monthly_price > 0 inside the PaidUsers CTE isolates paying subscribers (Pro or Enterprise) before joining users to pull each customer's email. Expressing the filter via monthly_price > 0 scales automatically if additional paid tiers are added, whereas filtering solely by plan_name = 'Pro' would miss Enterprise plans. Be careful not to omit the active status check, which would include churned or cancelled subscriptions.");

  addQ('Warehouse Inventory Summary CTE', 'Medium', 'Common Table Expressions', 'logistics_supply',
    'Using a CTE WarehouseStats, calculate total inventory units and distinct items per warehouse_id, then join with warehouses to show warehouse name, total_units, and item_count.',
    ['name', 'total_units', 'item_count'], false,
    'WITH WarehouseStats AS (SELECT warehouse_id, SUM(quantity_on_hand) AS total_units, COUNT(*) AS item_count FROM inventory GROUP BY warehouse_id) SELECT w.name, ws.total_units, ws.item_count FROM warehouses w JOIN WarehouseStats ws ON w.warehouse_id = ws.warehouse_id;',
    'WITH WarehouseStats AS (SELECT warehouse_id, SUM(quantity_on_hand) AS total_units, COUNT(*) AS item_count FROM inventory GROUP BY warehouse_id) SELECT w.name, ws.total_units, ws.item_count FROM warehouses w JOIN WarehouseStats ws ON w.warehouse_id = ws.warehouse_id;',
    "Aggregate summed quantity_on_hand and item row count per warehouse_id in a WarehouseStats CTE, then join warehouses.",
    "Grouping inventory by warehouse_id inside the WarehouseStats CTE calculates both total_units via SUM(quantity_on_hand) and item_count via COUNT(*) in a single scan before joining warehouses for w.name. Joining the pre-aggregated CTE keeps warehouse lookups 1-to-1 and easy to extend with capacity utilization metrics. A common mistake is reversing COUNT(*) and SUM(quantity_on_hand) or forgetting to alias w.name if needed.");

  addQ('Carrier Average Shipping Cost CTE', 'Medium', 'Common Table Expressions', 'logistics_supply',
    'Using a CTE, calculate the average shipping_cost per carrier, and return carrier and avg_cost for carriers with avg_cost > 250.',
    ['carrier', 'avg_cost'], false,
    'WITH CarrierAvg AS (SELECT carrier, AVG(shipping_cost) AS avg_cost FROM shipments GROUP BY carrier) SELECT carrier, avg_cost FROM CarrierAvg WHERE avg_cost > 250;',
    'WITH CarrierAvg AS (SELECT carrier, AVG(shipping_cost) AS avg_cost FROM shipments GROUP BY carrier) SELECT carrier, avg_cost FROM CarrierAvg WHERE avg_cost > 250;',
    "Compute the average shipping_cost per carrier inside a CTE, then filter rows above 250 in the outer query.",
    "Aggregating AVG(shipping_cost) grouped by carrier inside a CTE creates an avg_cost column that can be filtered cleanly with WHERE avg_cost > 250 in the main query. This two-step CTE structure separates metric definition from threshold filtering, though a single-block GROUP BY carrier HAVING AVG(shipping_cost) > 250 produces the same output. Be sure not to filter WHERE shipping_cost > 250 before averaging, which drops cheap shipments and inflates every carrier's mean.");

  // ==========================================
  // TOPIC 10: CASE & Conditionals (18)
  // ==========================================
  addQ('Employee Salary Tier Classification', 'Medium', 'CASE & Conditionals', 'company_hr',
    "Categorize employees into salary tiers: 'High' if salary >= 100000, 'Mid' if salary >= 70000, else 'Entry'. Return first_name, salary, and salary_tier.",
    ['first_name', 'salary', 'salary_tier'], false,
    "SELECT first_name, salary, CASE WHEN salary >= 100000 THEN 'High' WHEN salary >= 70000 THEN 'Mid' ELSE 'Entry' END AS salary_tier FROM employees;",
    "SELECT first_name, salary, CASE WHEN salary >= 100000 THEN 'High' WHEN salary >= 70000 THEN 'Mid' ELSE 'Entry' END AS salary_tier FROM employees;",
    "Use a searched CASE expression evaluating the highest salary threshold first before falling through to Mid and Entry.",
    "A searched CASE expression evaluates WHEN branches top to bottom and stops at the first true condition, so checking salary >= 100000 before salary >= 70000 correctly assigns High, Mid, and Entry tiers. Reversing those two branches is a common bug because any 100k+ salary also satisfies >= 70000 and would be mislabeled Mid unless bounded with AND. Always close CASE with END AS salary_tier so the output column matches the required name.");

  addQ('Project Status Priority', 'Medium', 'CASE & Conditionals', 'company_hr',
    "Map project status to an urgency indicator: 'Completed' -> 'Archive', 'In Progress' -> 'Urgent', 'Planning' -> 'Upcoming'. Return project_name and urgency.",
    ['project_name', 'urgency'], false,
    "SELECT project_name, CASE status WHEN 'Completed' THEN 'Archive' WHEN 'In Progress' THEN 'Urgent' WHEN 'Planning' THEN 'Upcoming' ELSE 'Unknown' END AS urgency FROM projects;",
    "SELECT project_name, CASE status WHEN 'Completed' THEN 'Archive' WHEN 'In Progress' THEN 'Urgent' WHEN 'Planning' THEN 'Upcoming' ELSE 'Unknown' END AS urgency FROM projects;",
    "Map each exact status string using a simple CASE expression with an ELSE fallback.",
    "A simple CASE expression (CASE status WHEN ... THEN ... END) compares status for equality against each literal value and maps it to an urgency label, falling back to 'Unknown' via ELSE. Simple CASE is concise for exact equality checks, though a searched CASE WHEN status = ... works equivalently. Omitting the ELSE clause is a common oversight that yields NULL if an unexpected status value appears.");

  addQ('Product Stock Availability Flag', 'Medium', 'CASE & Conditionals', 'ecommerce',
    "Categorize product availability: 'Out of Stock' if stock_quantity = 0, 'Low Stock' if stock_quantity < 20, else 'In Stock'. Return name, stock_quantity, and stock_status.",
    ['name', 'stock_quantity', 'stock_status'], false,
    "SELECT name, stock_quantity, CASE WHEN stock_quantity = 0 THEN 'Out of Stock' WHEN stock_quantity < 20 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status FROM products;",
    "SELECT name, stock_quantity, CASE WHEN stock_quantity = 0 THEN 'Out of Stock' WHEN stock_quantity < 20 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status FROM products;",
    "Evaluate stock_quantity thresholds in a searched CASE expression starting from zero, then low stock, then the rest.",
    "This searched CASE expression checks stock_quantity = 0 before stock_quantity < 20 so out-of-stock items are not swallowed by the broader < 20 condition. Short-circuit evaluation ensures each row receives the first matching label and defaults remaining rows to 'In Stock' via ELSE. Reversing the branches or forgetting ELSE leaves zero-stock items mislabeled or normal inventory returned as NULL.");

  addQ('Conditional Count of Orders by Status', 'Medium', 'CASE & Conditionals', 'ecommerce',
    'Calculate total_orders, completed_orders (status \'Completed\'), and cancelled_orders (status \'Cancelled\') in a single summary row using conditional aggregation.',
    ['total_orders', 'completed_orders', 'cancelled_orders'], false,
    "SELECT COUNT(*) AS total_orders, SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders, SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders FROM orders;",
    "SELECT COUNT(*) AS total_orders, SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders, SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders FROM orders;",
    "Compute total_orders with COUNT(*) alongside two conditional SUM(CASE...) expressions for completed and cancelled counts.",
    "Conditional aggregation places CASE WHEN inside SUM() to count multiple filtered subsets of orders in a single table scan alongside COUNT(*) for total_orders. Returning 1 for matching rows and 0 otherwise guarantees exact zero counts instead of NULL when a status is absent. Alternatively, COUNT(CASE WHEN status = ... THEN 1 END) achieves the same result because COUNT ignores NULLs, whereas filtering with WHERE status = 'Completed' would wrongly drop cancelled and total counts.");

  addQ('Customer Order Value Bracket', 'Medium', 'CASE & Conditionals', 'ecommerce',
    "Classify orders: 'Premium' if total_amount >= 1000, 'Standard' if total_amount >= 300, else 'Small'. Return order_id, total_amount, and bracket.",
    ['order_id', 'total_amount', 'bracket'], false,
    "SELECT order_id, total_amount, CASE WHEN total_amount >= 1000 THEN 'Premium' WHEN total_amount >= 300 THEN 'Standard' ELSE 'Small' END AS bracket FROM orders;",
    "SELECT order_id, total_amount, CASE WHEN total_amount >= 1000 THEN 'Premium' WHEN total_amount >= 300 THEN 'Standard' ELSE 'Small' END AS bracket FROM orders;",
    "Use a searched CASE expression testing total_amount from the highest bracket downward.",
    "Evaluating total_amount >= 1000 first and total_amount >= 300 second in a searched CASE expression partitions orders into Premium, Standard, and Small brackets without overlapping ranges. Ordering thresholds monotonically downward avoids redundant AND upper-bound checks on each branch. Writing >= 300 first is a frequent mistake that misclassifies >= 1000 orders as Standard.");

  addQ('Grade Pass Fail Status', 'Medium', 'CASE & Conditionals', 'university',
    "Label student enrollments: 'Pass' if grade_score >= 80, else 'Review Needed'. Return student_id, course_id, grade_score, and pass_status.",
    ['student_id', 'course_id', 'grade_score', 'pass_status'], false,
    "SELECT student_id, course_id, grade_score, CASE WHEN grade_score >= 80 THEN 'Pass' ELSE 'Review Needed' END AS pass_status FROM enrollments;",
    "SELECT student_id, course_id, grade_score, CASE WHEN grade_score >= 80 THEN 'Pass' ELSE 'Review Needed' END AS pass_status FROM enrollments;",
    "Use a binary searched CASE expression comparing grade_score against the 80-point passing threshold.",
    "A binary searched CASE expression classifies every enrollment row as 'Pass' when grade_score >= 80 and 'Review Needed' otherwise. Using CASE in SELECT preserves individual student and course rows while adding a computed status column. Watch out for using strictly > 80 instead of >= 80, which mislabels borderline scores of exactly 80, or using SQLite's non-standard IIF() instead of portable ANSI CASE.");

  addQ('Professor Tenure Label', 'Medium', 'CASE & Conditionals', 'university',
    "Display professor name and tenure_status: 'Tenured' if tenure = 1, else 'Untenured'.",
    ['name', 'tenure_status'], false,
    "SELECT name, CASE WHEN tenure = 1 THEN 'Tenured' ELSE 'Untenured' END AS tenure_status FROM professors;",
    "SELECT name, CASE WHEN tenure = 1 THEN 'Tenured' ELSE 'Untenured' END AS tenure_status FROM professors;",
    "Translate the numeric tenure flag into readable text labels with a CASE expression.",
    "Using CASE WHEN tenure = 1 THEN 'Tenured' ELSE 'Untenured' END converts a stored integer boolean flag into presentation-ready strings directly in SQL. Mapping flags inside the query keeps downstream reports consistent without duplicating display logic in application code. Note that if tenure could ever be NULL, adding an explicit WHEN tenure = 0 branch or COALESCE prevents NULLs from falling silently into 'Untenured'.");

  addQ('Course Credit Load Label', 'Medium', 'CASE & Conditionals', 'university',
    "Categorize courses: 'Heavy' if credits >= 4, else 'Standard'. Return title, credits, and credit_load.",
    ['title', 'credits', 'credit_load'], false,
    "SELECT title, credits, CASE WHEN credits >= 4 THEN 'Heavy' ELSE 'Standard' END AS credit_load FROM courses;",
    "SELECT title, credits, CASE WHEN credits >= 4 THEN 'Heavy' ELSE 'Standard' END AS credit_load FROM courses;",
    "Classify courses into Heavy or Standard using a CASE expression on the credits column.",
    "A searched CASE expression inspects each course's credits value and labels rows with 4 or more credits as 'Heavy', assigning 'Standard' to all remaining rows via ELSE. Keeping the condition >= 4 handles 4-credit and higher-credit labs or seminars cleanly without listing specific integers. Forgetting the AS credit_load column alias or writing > 4 instead of >= 4 are the two most common mistakes.");

  addQ('Transaction Fraud Alert Tag', 'Medium', 'CASE & Conditionals', 'fintech_banking',
    "Select txn_id, amount, and fraud_label: 'FRAUD ALERT' if is_fraud = 1, else 'Normal'.",
    ['txn_id', 'amount', 'fraud_label'], false,
    "SELECT txn_id, amount, CASE WHEN is_fraud = 1 THEN 'FRAUD ALERT' ELSE 'Normal' END AS fraud_label FROM transactions;",
    "SELECT txn_id, amount, CASE WHEN is_fraud = 1 THEN 'FRAUD ALERT' ELSE 'Normal' END AS fraud_label FROM transactions;",
    "Use a CASE expression on the is_fraud flag to emit either an alert label or Normal.",
    "Inspecting the binary is_fraud column inside a CASE expression maps flagged transactions (1) to 'FRAUD ALERT' and legitimate ones (0) to 'Normal' for compliance review. Because exact label casing matters in grading and automated alerts, double-check 'FRAUD ALERT' versus 'Normal'. Filtering WHERE is_fraud = 1 instead of categorizing every row is a common mistake that omits normal transactions from the ledger output.");

  addQ('Account Balance Health Check', 'Medium', 'CASE & Conditionals', 'fintech_banking',
    "Label accounts: 'VIP' if balance >= 100000, 'Healthy' if balance >= 10000, else 'Low Balance'. Return customer_name, balance, and health_status.",
    ['customer_name', 'balance', 'health_status'], false,
    "SELECT customer_name, balance, CASE WHEN balance >= 100000 THEN 'VIP' WHEN balance >= 10000 THEN 'Healthy' ELSE 'Low Balance' END AS health_status FROM accounts;",
    "SELECT customer_name, balance, CASE WHEN balance >= 100000 THEN 'VIP' WHEN balance >= 10000 THEN 'Healthy' ELSE 'Low Balance' END AS health_status FROM accounts;",
    "Order balance comparisons from the 100,000 VIP tier down to 10,000 inside a searched CASE expression.",
    "Because CASE stops at the first matching WHEN clause, testing balance >= 100000 before balance >= 10000 cleanly segments VIP, Healthy, and Low Balance accounts without needing BETWEEN bounds. Putting the 10,000 branch first would misclassify six-figure balances as Healthy unless you added an upper bound. Verify strict column aliasing as health_status so the result matches required columns.");

  addQ('Movie Era Categorization', 'Medium', 'CASE & Conditionals', 'cinema_streaming',
    "Categorize release year: 'Classic' if release_year < 2005, 'Modern' if release_year < 2020, else 'Recent'. Return title, release_year, and era.",
    ['title', 'release_year', 'era'], false,
    "SELECT title, release_year, CASE WHEN release_year < 2005 THEN 'Classic' WHEN release_year < 2020 THEN 'Modern' ELSE 'Recent' END AS era FROM movies;",
    "SELECT title, release_year, CASE WHEN release_year < 2005 THEN 'Classic' WHEN release_year < 2020 THEN 'Modern' ELSE 'Recent' END AS era FROM movies;",
    "Branch on release_year in ascending chronological order using a searched CASE expression.",
    "Evaluating release_year < 2005 first and release_year < 2020 second inside a searched CASE expression splits the catalog into three non-overlapping historical periods, with 2020 and newer falling into ELSE. Checking ascending upper bounds (< 2005 before < 2020) works by the same short-circuit rule as descending lower bounds. Putting < 2020 before < 2005 is a common bug that traps pre-2005 films in the Modern bucket.");

  addQ('Box Office Hit Classification', 'Medium', 'CASE & Conditionals', 'cinema_streaming',
    "Classify movies: 'Megahit' if box_office_millions >= 500, 'Hit' if box_office_millions >= 100, else 'Modest'. Return title, box_office_millions, and hit_category.",
    ['title', 'box_office_millions', 'hit_category'], false,
    "SELECT title, box_office_millions, CASE WHEN box_office_millions >= 500 THEN 'Megahit' WHEN box_office_millions >= 100 THEN 'Hit' ELSE 'Modest' END AS hit_category FROM movies;",
    "SELECT title, box_office_millions, CASE WHEN box_office_millions >= 500 THEN 'Megahit' WHEN box_office_millions >= 100 THEN 'Hit' ELSE 'Modest' END AS hit_category FROM movies;",
    "Compare box_office_millions from highest threshold downward inside a searched CASE expression.",
    "A searched CASE expression ordered from box_office_millions >= 500 down to >= 100 separates Megahit, Hit, and Modest films in a single scan. Using >= rather than > ensures boundary totals of exactly 500 or 100 million enter the higher tier as specified. Checking >= 100 first without an upper bound would swallow 500+ million blockbusters into the Hit category.");

  addQ('Book Length Category', 'Medium', 'CASE & Conditionals', 'library_system',
    "Classify books by page count: 'Epic' if pages >= 500, 'Standard' if pages >= 300, else 'Short'. Return title, pages, and length_category.",
    ['title', 'pages', 'length_category'], false,
    "SELECT title, pages, CASE WHEN pages >= 500 THEN 'Epic' WHEN pages >= 300 THEN 'Standard' ELSE 'Short' END AS length_category FROM books;",
    "SELECT title, pages, CASE WHEN pages >= 500 THEN 'Epic' WHEN pages >= 300 THEN 'Standard' ELSE 'Short' END AS length_category FROM books;",
    "Use a searched CASE expression on pages starting from 500 pages down to 300 pages.",
    "Evaluating pages >= 500 before pages >= 300 inside a searched CASE expression categorizes books into Epic, Standard, and Short length tiers without overlapping conditions. Ordering thresholds descending lets the ELSE clause catch everything under 300 pages cleanly. Watch out for omitting ELSE or reversing the two WHEN thresholds, which breaks classification for books of 500+ pages.");

  addQ('Member Loan Return Status', 'Medium', 'CASE & Conditionals', 'library_system',
    "Label loans: 'Returned' if return_date is present (not null), else 'Checked Out'. Return loan_id, member_id, and loan_status.",
    ['loan_id', 'member_id', 'loan_status'], false,
    "SELECT loan_id, member_id, CASE WHEN return_date IS NOT NULL THEN 'Returned' ELSE 'Checked Out' END AS loan_status FROM book_loans;",
    "SELECT loan_id, member_id, CASE WHEN return_date IS NOT NULL THEN 'Returned' ELSE 'Checked Out' END AS loan_status FROM book_loans;",
    "Test whether return_date is present using IS NOT NULL inside a CASE expression.",
    "Checking WHEN return_date IS NOT NULL inside CASE distinguishes returned loans from active checkouts that still have a NULL return_date. Using != NULL or = NULL instead of IS NOT NULL is a frequent SQL mistake because any comparison with NULL evaluates to unknown, sending every row into the ELSE branch. Alternatively, CASE WHEN return_date IS NULL THEN 'Checked Out' ELSE 'Returned' END expresses the same binary check.");

  addQ('Subscription Revenue Category', 'Medium', 'CASE & Conditionals', 'saas_analytics',
    "Classify plan: 'Enterprise' if monthly_price >= 200, 'SMB' if monthly_price > 0, else 'Free Tier'. Return user_id, monthly_price, and tier_label.",
    ['user_id', 'monthly_price', 'tier_label'], false,
    "SELECT user_id, monthly_price, CASE WHEN monthly_price >= 200 THEN 'Enterprise' WHEN monthly_price > 0 THEN 'SMB' ELSE 'Free Tier' END AS tier_label FROM subscriptions;",
    "SELECT user_id, monthly_price, CASE WHEN monthly_price >= 200 THEN 'Enterprise' WHEN monthly_price > 0 THEN 'SMB' ELSE 'Free Tier' END AS tier_label FROM subscriptions;",
    "Branch on monthly_price from the 200 Enterprise floor down to positive prices above zero.",
    "Ordering a searched CASE expression from monthly_price >= 200 down to monthly_price > 0 classifies Enterprise, SMB, and Free Tier subscriptions cleanly in one pass. Placing monthly_price > 0 first is a common mistake because Enterprise plans also satisfy > 0 and would all be labeled SMB. Always include ELSE 'Free Tier' so zero-price rows do not return NULL.");

  addQ('User Event Device Type', 'Medium', 'CASE & Conditionals', 'saas_analytics',
    "Map platform: 'Mobile' if platform IN ('ios', 'android'), else 'Desktop'. Return event_id, platform, and device_category.",
    ['event_id', 'platform', 'device_category'], false,
    "SELECT event_id, platform, CASE WHEN platform IN ('ios', 'android') THEN 'Mobile' ELSE 'Desktop' END AS device_category FROM events;",
    "SELECT event_id, platform, CASE WHEN platform IN ('ios', 'android') THEN 'Mobile' ELSE 'Desktop' END AS device_category FROM events;",
    "Use an IN list inside a CASE expression to group mobile platforms together and default others to Desktop.",
    "Using CASE WHEN platform IN ('ios', 'android') THEN 'Mobile' ELSE 'Desktop' END maps multiple raw client identifiers into two high-level device categories. Grouping values with IN inside WHEN is cleaner and easier to maintain than chaining OR conditions. Be mindful of exact lowercase matching ('ios', 'android'), because SQLite string comparisons are case-sensitive by default.");

  addQ('Shipment Delivery Performance', 'Medium', 'CASE & Conditionals', 'logistics_supply',
    "Label shipments: 'Late' if status = 'Delayed', 'Complete' if status = 'Delivered', else 'In Transit'. Return shipment_id, carrier, and performance.",
    ['shipment_id', 'carrier', 'performance'], false,
    "SELECT shipment_id, carrier, CASE WHEN status = 'Delayed' THEN 'Late' WHEN status = 'Delivered' THEN 'Complete' ELSE 'In Transit' END AS performance FROM shipments;",
    "SELECT shipment_id, carrier, CASE WHEN status = 'Delayed' THEN 'Late' WHEN status = 'Delivered' THEN 'Complete' ELSE 'In Transit' END AS performance FROM shipments;",
    "Use a simple or searched CASE expression mapping Delayed and Delivered statuses with an In Transit fallback.",
    "A CASE expression maps shipment statuses directly to operational labels—'Delayed' to 'Late', 'Delivered' to 'Complete', and remaining statuses to 'In Transit' via ELSE. Choosing ELSE 'In Transit' handles active transit rows concisely, though an explicit WHEN status = 'In Transit' branch before an 'Unknown' fallback is a safer alternative in production schemas with unexpected states. Filtering with WHERE instead of using CASE would drop non-matching shipments instead of labeling all rows.");

  addQ('Supplier Quality Tier', 'Medium', 'CASE & Conditionals', 'logistics_supply',
    "Classify suppliers: 'Tier 1 Gold' if rating >= 4.7, 'Tier 2 Silver' if rating >= 4.5, else 'Tier 3 Bronze'. Return supplier_name, rating, and quality_tier.",
    ['supplier_name', 'rating', 'quality_tier'], false,
    "SELECT supplier_name, rating, CASE WHEN rating >= 4.7 THEN 'Tier 1 Gold' WHEN rating >= 4.5 THEN 'Tier 2 Silver' ELSE 'Tier 3 Bronze' END AS quality_tier FROM suppliers;",
    "SELECT supplier_name, rating, CASE WHEN rating >= 4.7 THEN 'Tier 1 Gold' WHEN rating >= 4.5 THEN 'Tier 2 Silver' ELSE 'Tier 3 Bronze' END AS quality_tier FROM suppliers;",
    "Evaluate supplier rating thresholds descending in a searched CASE expression.",
    "Checking rating >= 4.7 before rating >= 4.5 in a searched CASE expression partitions suppliers into Gold, Silver, and Bronze tiers cleanly. Descending threshold order prevents top-rated vendors from stopping at the >= 4.5 branch. Remember to alias the resulting expression as quality_tier and avoid floating-point rounding changes before comparing.");

  // Chain to Part 3
  require('./questions_part3.cjs')(addQ);
};
