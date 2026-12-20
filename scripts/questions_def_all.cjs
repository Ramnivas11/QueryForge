module.exports = function(addQ) {
  // Topics 1 - 7: Fundamentals, WHERE, Sorting, Aggregates, Group By, Inner Joins, Left Joins
  // ==========================================
  // TOPIC 1: Fundamentals & SELECT (18)
  // ==========================================
  addQ('All Active Employees', 'Easy', 'Fundamentals & SELECT', 'company_hr',
    'Retrieve all columns for employees who are currently Active.',
    ['emp_id', 'first_name', 'last_name', 'dept_id', 'manager_id', 'hire_date', 'salary', 'status'], false,
    'SELECT * FROM employees WHERE status = ...;',
    "SELECT * FROM employees WHERE status = 'Active';",
    "Retrieve every column of the employees table and filter rows where status equals 'Active'.",
    "SELECT * projects every column from the employees table while WHERE status = 'Active' restricts the result set to currently active personnel. String literals in SQL use single quotes and are case-sensitive in SQLite by default. Although SELECT * is convenient when all columns are explicitly requested, listing explicit column names is preferred in production queries so schema changes do not break downstream consumers.");

  addQ('Department Names and Locations', 'Easy', 'Fundamentals & SELECT', 'company_hr',
    'Select the department name and location for every department in the company.',
    ['dept_name', 'location'], false,
    'SELECT dept_name, location FROM departments;',
    'SELECT dept_name, location FROM departments;',
    "List only the dept_name and location columns from the departments table.",
    "Specifying dept_name and location explicitly in SELECT performs column projection on the departments table, returning only those two attributes for every row. Avoiding SELECT * reduces unnecessary data transfer and guarantees a predictable output schema. Remember to separate column names with commas and omit a trailing comma before FROM.");

  addQ('High Budget Departments', 'Easy', 'Fundamentals & SELECT', 'company_hr',
    'Find all departments that have a budget exceeding $500,000.',
    ['dept_id', 'dept_name', 'location', 'budget'], false,
    'SELECT * FROM departments WHERE budget > 500000;',
    'SELECT * FROM departments WHERE budget > 500000;',
    "Read every column of the departments table and filter rows using a greater-than comparison on budget.",
    "Combining SELECT * FROM departments with WHERE budget > 500000 compares each row's numeric budget against 500000 and returns only matching departments. Notice that numeric literals should be written without currency symbols or commas (500000, not $500,000), and strictly greater (>) excludes departments budgeted at exactly 500,000. Using >= instead of > is a common boundary error.");

  addQ('Catalog Products Listing', 'Easy', 'Fundamentals & SELECT', 'ecommerce',
    'Retrieve the name, price, and stock_quantity of all active products.',
    ['name', 'price', 'stock_quantity'], false,
    'SELECT name, price, stock_quantity FROM products WHERE is_active = 1;',
    'SELECT name, price, stock_quantity FROM products WHERE is_active = 1;',
    "Project name, price, and stock_quantity from products where the integer active flag equals 1.",
    "In SQLite, booleans are typically stored as integers (1 for true, 0 for false), so WHERE is_active = 1 filters out discontinued items while projecting name, price, and stock_quantity. Writing WHERE is_active = 'true' is a frequent cross-dialect mistake that returns zero rows on integer flag columns. Note that SQLite also treats bare TRUE as 1, though comparing = 1 matches the schema convention directly.");

  addQ('Customer Geographic Directory', 'Easy', 'Fundamentals & SELECT', 'ecommerce',
    'List all unique countries where our customers reside.',
    ['country'], false,
    'SELECT DISTINCT country FROM customers;',
    'SELECT DISTINCT country FROM customers;',
    "Apply the DISTINCT keyword to the country column from customers.",
    "Adding DISTINCT immediately after SELECT deduplicates repeated country strings from the customers table so each country appears only once in the output. Without DISTINCT, customers living in the same country would produce duplicate rows. An alternative that produces the same unique list is SELECT country FROM customers GROUP BY country, which is handy if you also decide to add a count later.");

  addQ('Products Priced Under 500', 'Easy', 'Fundamentals & SELECT', 'ecommerce',
    'Select product names and prices for products costing strictly less than $500.',
    ['name', 'price'], false,
    'SELECT name, price FROM products WHERE price < 500;',
    'SELECT name, price FROM products WHERE price < 500;',
    "Project name and price from products with a strictly less-than filter on price.",
    "Selecting name and price from products with WHERE price < 500 applies a numeric inequality filter to return only items priced strictly under 500. Checking < rather than <= ensures a product priced at exactly 500.00 is excluded as requested. Remember to project only the two requested columns instead of using SELECT *.");

  addQ('University Course Directory', 'Easy', 'Fundamentals & SELECT', 'university',
    'List all course codes, course titles, and their credit amounts.',
    ['course_code', 'title', 'credits'], false,
    'SELECT course_code, title, credits FROM courses;',
    'SELECT course_code, title, credits FROM courses;',
    "Project only the three requested columns out of the courses table.",
    "Selecting course_code, title, and credits from courses projects the three catalog attributes for every course row without filtering or joining. Explicitly naming columns guarantees the exact column order required by the problem. Always verify column spelling—here course_code uses an underscore and credits is plural.");

  addQ('Four Credit Courses', 'Easy', 'Fundamentals & SELECT', 'university',
    'Identify all courses that confer exactly 4 credits.',
    ['course_code', 'title', 'credits'], false,
    'SELECT course_code, title, credits FROM courses WHERE credits = 4;',
    'SELECT course_code, title, credits FROM courses WHERE credits = 4;',
    "Filter courses in the WHERE clause where credits equals 4.",
    "Combining column projection (course_code, title, credits) with WHERE credits = 4 isolates courses carrying an exact 4-credit load. Because credits is numeric, comparing directly against 4 without quotes performs an exact integer match. A common mistake is wrapping 4 in quotes unnecessarily or projecting all columns with SELECT * instead of the three requested fields.");

  addQ('Active Bank Checking Accounts', 'Easy', 'Fundamentals & SELECT', 'fintech_banking',
    'Retrieve all checking accounts that currently have an Active status.',
    ['account_id', 'customer_name', 'balance'], false,
    "SELECT account_id, customer_name, balance FROM accounts WHERE account_type = 'Checking' AND status = 'Active';",
    "SELECT account_id, customer_name, balance FROM accounts WHERE account_type = 'Checking' AND status = 'Active';",
    "Use AND in WHERE to match both account_type Checking and status Active.",
    "A compound WHERE predicate with AND (account_type = 'Checking' AND status = 'Active') ensures every returned account satisfies both conditions simultaneously. Using OR instead of AND is a frequent mistake that leaks closed checking accounts and active savings accounts into the output. Verify exact string capitalization because SQLite string comparisons are case-sensitive.");

  addQ('High Value Account Balances', 'Easy', 'Fundamentals & SELECT', 'fintech_banking',
    'Find customer names and balances for accounts with a balance greater than or equal to $50,000.',
    ['customer_name', 'balance'], false,
    'SELECT customer_name, balance FROM accounts WHERE balance >= 50000;',
    'SELECT customer_name, balance FROM accounts WHERE balance >= 50000;',
    "Filter accounts using an inclusive greater-than-or-equal comparison on balance.",
    "Using >= 50000 in the WHERE clause over accounts includes balances starting at 50,000 and above while projecting customer_name and balance. Writing > 50000 instead of >= 50000 is a common off-by-one mistake that drops accounts sitting at exactly $50,000. Remember to write numeric thresholds as plain numbers without dollar signs or commas.");

  addQ('Film Release Years', 'Easy', 'Fundamentals & SELECT', 'cinema_streaming',
    'Select the title, release year, and duration in minutes of all movies.',
    ['title', 'release_year', 'duration_minutes'], false,
    'SELECT title, release_year, duration_minutes FROM movies;',
    'SELECT title, release_year, duration_minutes FROM movies;',
    "Project only the three requested columns from the movies table.",
    "Listing title, release_year, and duration_minutes explicitly in SELECT retrieves those three columns for all rows in movies without adding any WHERE filter. Explicit projection is preferred over SELECT * because it returns the exact schema expected and avoids pulling large unused fields. Check column names carefully—the runtime column is named duration_minutes rather than runtime.");

  addQ('Movies Released After 2015', 'Easy', 'Fundamentals & SELECT', 'cinema_streaming',
    'List the title and box office gross (in millions) for all movies released after the year 2015.',
    ['title', 'box_office_millions'], false,
    'SELECT title, box_office_millions FROM movies WHERE release_year > 2015;',
    'SELECT title, box_office_millions FROM movies WHERE release_year > 2015;',
    "Filter movies in WHERE for release_year strictly greater than 2015.",
    "Filtering WHERE release_year > 2015 restricts the movies projection to films released from 2016 onward while returning title and box_office_millions. Because 'after the year 2015' excludes 2015 itself, using >= 2015 is a common boundary error. An alternative expression is release_year >= 2016, which produces identical results for integer release years.");

  addQ('Distinct Book Genres', 'Easy', 'Fundamentals & SELECT', 'library_system',
    'Find all distinct literary genres represented in the library book catalog.',
    ['genre'], false,
    'SELECT DISTINCT genre FROM books;',
    'SELECT DISTINCT genre FROM books;',
    "Apply DISTINCT to the genre column of the books table.",
    "SELECT DISTINCT genre scans the books table and removes repeated genre strings so every literary category appears only once in the output. Without DISTINCT, a library with multiple titles in the same genre returns duplicate genre rows. Grouping via SELECT genre FROM books GROUP BY genre is an equivalent alternative when you also want counts per genre.");

  addQ('Books with High Copy Count', 'Easy', 'Fundamentals & SELECT', 'library_system',
    'Select titles and page counts of books with at least 6 total copies.',
    ['title', 'pages'], false,
    'SELECT title, pages FROM books WHERE copies_total >= 6;',
    'SELECT title, pages FROM books WHERE copies_total >= 6;',
    "Filter books with an inclusive greater-than-or-equal comparison on copies_total.",
    "Filtering WHERE copies_total >= 6 selects every book title holding six or more total copies while projecting only title and pages. Using strictly > 6 is a common mistake that drops books with exactly 6 copies. Notice that filtering happens on copies_total even though copies_total is not included in the SELECT list.");

  addQ('Pro Subscription Accounts', 'Easy', 'Fundamentals & SELECT', 'saas_analytics',
    'Select user_id, monthly_price, and status for all Pro plan subscriptions.',
    ['user_id', 'monthly_price', 'status'], false,
    "SELECT user_id, monthly_price, status FROM subscriptions WHERE plan_name = 'Pro';",
    "SELECT user_id, monthly_price, status FROM subscriptions WHERE plan_name = 'Pro';",
    "Filter subscriptions where plan_name matches 'Pro'.",
    "Applying WHERE plan_name = 'Pro' on subscriptions isolates every Pro-tier record regardless of status while selecting user_id, monthly_price, and status. Remember to wrap the text literal 'Pro' in single quotes with matching capitalization. A common error is adding an extra filter like status = 'active' when cancelled or trial Pro records should also be returned.");

  addQ('Active SaaS Subscriptions', 'Easy', 'Fundamentals & SELECT', 'saas_analytics',
    "Retrieve all subscriptions that have a status of 'active'.",
    ['sub_id', 'user_id', 'plan_name'], false,
    "SELECT sub_id, user_id, plan_name FROM subscriptions WHERE status = 'active';",
    "SELECT sub_id, user_id, plan_name FROM subscriptions WHERE status = 'active';",
    "Filter the subscriptions table for rows matching lowercase 'active' status.",
    "Filtering WHERE status = 'active' returns sub_id, user_id, and plan_name for ongoing subscriptions while excluding churned or paused rows. Pay close attention to lowercase 'active' in this schema—writing 'Active' fails in SQLite because standard = text comparisons are case-sensitive. Using LOWER(status) = 'active' is a defensive alternative when casing is uncertain.");

  addQ('Warehouse Capacity Overview', 'Easy', 'Fundamentals & SELECT', 'logistics_supply',
    'List the name, city, and square footage capacity of all logistics warehouses.',
    ['name', 'city', 'capacity_sqft'], false,
    'SELECT name, city, capacity_sqft FROM warehouses;',
    'SELECT name, city, capacity_sqft FROM warehouses;',
    "Project only name, city, and capacity_sqft out of the warehouses table.",
    "Explicit column projection on warehouses returns name, city, and capacity_sqft for every facility without filtering rows. Listing the three required columns in order keeps the result clean and matches the expected output structure. Double-check the spelling of capacity_sqft rather than guessing capacity.");

  addQ('High Capacity Warehouses', 'Easy', 'Fundamentals & SELECT', 'logistics_supply',
    'Find warehouses that have a storage capacity strictly greater than 200,000 square feet.',
    ['name', 'capacity_sqft'], false,
    'SELECT name, capacity_sqft FROM warehouses WHERE capacity_sqft > 200000;',
    'SELECT name, capacity_sqft FROM warehouses WHERE capacity_sqft > 200000;',
    "Filter warehouses where capacity_sqft is strictly larger than 200000.",
    "Using WHERE capacity_sqft > 200000 filters warehouses to facilities exceeding 200,000 square feet while returning name and capacity_sqft. Using >= instead of > is a common boundary bug when the prompt specifies strictly greater, and writing 200,000 with a comma causes a SQL syntax error.");

  // ==========================================
  // TOPIC 2: WHERE & Filtering (18)
  // ==========================================
  addQ('Salary Range Filter', 'Easy', 'WHERE & Filtering', 'company_hr',
    'Find the first name, last name, and salary of employees earning between $70,000 and $100,000 inclusive.',
    ['first_name', 'last_name', 'salary'], false,
    'SELECT first_name, last_name, salary FROM employees WHERE salary BETWEEN 70000 AND 100000;',
    'SELECT first_name, last_name, salary FROM employees WHERE salary BETWEEN 70000 AND 100000;',
    "Use the inclusive BETWEEN operator on salary with the lower and upper bounds.",
    "The BETWEEN 70000 AND 100000 predicate checks whether salary lies inclusively within [70000, 100000], making it concise for range filtering. Always place the smaller value first in BETWEEN low AND high, because reversing the bounds returns zero rows. An identical alternative is salary >= 70000 AND salary <= 100000.");

  addQ('San Francisco and Austin Departments', 'Easy', 'WHERE & Filtering', 'company_hr',
    "Select departments located in either 'San Francisco' or 'Austin'.",
    ['dept_name', 'location'], false,
    "SELECT dept_name, location FROM departments WHERE location IN ('San Francisco', 'Austin');",
    "SELECT dept_name, location FROM departments WHERE location IN ('San Francisco', 'Austin');",
    "Filter departments whose location matches either city using the IN list operator.",
    "Using WHERE location IN ('San Francisco', 'Austin') tests whether each department's location matches any value in the list, which is cleaner and scales better than chaining OR conditions. A common mistake is connecting location = 'San Francisco' AND location = 'Austin', which is impossible for a single row and always returns zero rows.");

  addQ('Active Employees in Engineering or Sales', 'Easy', 'WHERE & Filtering', 'company_hr',
    'Find all active employees who belong to department 1 (Engineering) or department 2 (Sales).',
    ['first_name', 'last_name', 'dept_id'], false,
    "SELECT first_name, last_name, dept_id FROM employees WHERE status = 'Active' AND dept_id IN (1, 2);",
    "SELECT first_name, last_name, dept_id FROM employees WHERE status = 'Active' AND dept_id IN (1, 2);",
    "Combine an equality filter on status with an IN filter on dept_id using AND.",
    "Combining status = 'Active' AND dept_id IN (1, 2) restricts employees to active staff in Engineering or Sales cleanly. Because IN has higher precedence than AND/OR logic ambiguity, IN avoids the common precedence bug of writing status = 'Active' AND dept_id = 1 OR dept_id = 2 without parentheses (which accidentally includes inactive staff in department 2).");

  addQ('Out-of-Stock or High-Price Products', 'Easy', 'WHERE & Filtering', 'ecommerce',
    'Identify products that have a stock_quantity of 0 or a price greater than $2,000.',
    ['name', 'price', 'stock_quantity'], false,
    'SELECT name, price, stock_quantity FROM products WHERE stock_quantity = 0 OR price > 2000;',
    'SELECT name, price, stock_quantity FROM products WHERE stock_quantity = 0 OR price > 2000;',
    "Combine the two product criteria in WHERE using OR so either match qualifies.",
    "Using OR between stock_quantity = 0 and price > 2000 returns products that satisfy either condition—out-of-stock items or luxury items over $2,000. Using AND instead of OR is the primary mistake here because an item rarely costs over $2,000 AND has zero stock unless specifically targeting stockouts of expensive goods.");

  addQ('Customers in North America', 'Easy', 'WHERE & Filtering', 'ecommerce',
    'Select customer first name, last name, and country for customers living in USA or Canada.',
    ['first_name', 'last_name', 'country'], false,
    "SELECT first_name, last_name, country FROM customers WHERE country IN ('USA', 'Canada');",
    "SELECT first_name, last_name, country FROM customers WHERE country IN ('USA', 'Canada');",
    "Filter customers using an IN list containing 'USA' and 'Canada'.",
    "WHERE country IN ('USA', 'Canada') matches customers living in either country in one compact predicate while selecting first_name, last_name, and country. An equivalent alternative uses OR (country = 'USA' OR country = 'Canada'), whereas writing AND between two mutually exclusive country values always yields an empty set.");

  addQ('Search Products by Keyword', 'Easy', 'WHERE & Filtering', 'ecommerce',
    "Find all products whose names contain the word 'Desk' anywhere in the string.",
    ['name', 'price'], false,
    "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
    "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
    "Use the LIKE operator with leading and trailing % wildcards around 'Desk'.",
    "LIKE '%Desk%' matches any product name containing 'Desk' at the beginning, middle, or end because the % wildcard matches zero or more characters. Omitting either % wildcard restricts matches strictly to names starting or ending with 'Desk'. Note that in SQLite, LIKE is case-insensitive for ASCII letters by default, whereas GLOB uses case-sensitive Unix wildcards (*).");

  addQ('Completed Orders Above 1000', 'Easy', 'WHERE & Filtering', 'ecommerce',
    'Find order_id, order_date, and total_amount for Completed orders with total_amount greater than $1,000.',
    ['order_id', 'order_date', 'total_amount'], false,
    "SELECT order_id, order_date, total_amount FROM orders WHERE status = 'Completed' AND total_amount > 1000;",
    "SELECT order_id, order_date, total_amount FROM orders WHERE status = 'Completed' AND total_amount > 1000;",
    "Join the status equality check and total_amount threshold with AND in WHERE.",
    "Combining WHERE status = 'Completed' AND total_amount > 1000 filters orders to settled high-value sales exceeding $1,000 while returning order_id, order_date, and total_amount. Using >= 1000 instead of > 1000 or swapping AND for OR are common errors that distort financial filters.");

  addQ('Tenured Professors with High Salary', 'Easy', 'WHERE & Filtering', 'university',
    'Select professors who have tenure (tenure = 1) and earn more than $160,000.',
    ['name', 'salary'], false,
    'SELECT name, salary FROM professors WHERE tenure = 1 AND salary > 160000;',
    'SELECT name, salary FROM professors WHERE tenure = 1 AND salary > 160000;',
    "Filter professors with both the integer tenure flag equal to 1 and salary above 160000.",
    "Using AND to pair tenure = 1 with salary > 160000 selects tenured faculty earning strictly more than $160,000. Because tenure is stored as an integer bit flag (1 or 0), comparing against integer 1 avoids type mismatches, and strictly > excludes 160,000 exactly.");

  addQ('Recent Undergraduates', 'Easy', 'WHERE & Filtering', 'university',
    "Find students who enrolled in the year 2022 or 2023 majoring in 'Computer Science'.",
    ['first_name', 'last_name', 'enrollment_year'], false,
    "SELECT first_name, last_name, enrollment_year FROM students WHERE major = 'Computer Science' AND enrollment_year >= 2022;",
    "SELECT first_name, last_name, enrollment_year FROM students WHERE major = 'Computer Science' AND enrollment_year >= 2022;",
    "Filter students by Computer Science major alongside enrollment_year in 2022 or 2023.",
    "Combining major = 'Computer Science' with enrollment_year >= 2022 (or enrollment_year IN (2022, 2023)) selects Computer Science students from the 2022 and 2023 cohorts. If future years like 2024 existed in another dataset, BETWEEN 2022 AND 2023 or IN (2022, 2023) is even tighter than >= 2022. Remember exact spelling and capitalization of 'Computer Science'.");

  addQ('Students with Grade A or B', 'Easy', 'WHERE & Filtering', 'university',
    "Select enrollment_id, student_id, and letter_grade for enrollments with letter_grade 'A' or 'B'.",
    ['enrollment_id', 'student_id', 'letter_grade'], false,
    "SELECT enrollment_id, student_id, letter_grade FROM enrollments WHERE letter_grade IN ('A', 'B');",
    "SELECT enrollment_id, student_id, letter_grade FROM enrollments WHERE letter_grade IN ('A', 'B');",
    "Use the IN operator on letter_grade to match 'A' or 'B'.",
    "WHERE letter_grade IN ('A', 'B') concisely checks membership in the target grade list while returning enrollment_id, student_id, and letter_grade. Using letter_grade = 'A' OR letter_grade = 'B' is equivalent, whereas letter_grade = 'A' AND letter_grade = 'B' is impossible for a single enrollment row.");

  addQ('Flagged Fraudulent Transactions', 'Easy', 'WHERE & Filtering', 'fintech_banking',
    'Retrieve all transaction details for transactions where is_fraud is equal to 1.',
    ['txn_id', 'account_id', 'amount', 'txn_date'], false,
    'SELECT txn_id, account_id, amount, txn_date FROM transactions WHERE is_fraud = 1;',
    'SELECT txn_id, account_id, amount, txn_date FROM transactions WHERE is_fraud = 1;',
    "Filter transactions where the binary is_fraud column equals 1.",
    "Filtering WHERE is_fraud = 1 extracts flagged transactions directly from transactions while projecting txn_id, account_id, amount, and txn_date. Matching integer 1 (without quotes) follows SQLite boolean flag conventions; avoid SELECT * if only the four audit columns are requested.");

  addQ('Large Debit Transactions', 'Easy', 'WHERE & Filtering', 'fintech_banking',
    'Find all Debit transactions with an amount exceeding $500.',
    ['txn_id', 'amount', 'txn_date'], false,
    "SELECT txn_id, amount, txn_date FROM transactions WHERE txn_type = 'Debit' AND amount > 500;",
    "SELECT txn_id, amount, txn_date FROM transactions WHERE txn_type = 'Debit' AND amount > 500;",
    "Combine the Debit transaction type check and amount > 500 filter using AND.",
    "A compound WHERE predicate (txn_type = 'Debit' AND amount > 500) returns only outgoing debit transactions strictly exceeding $500. Omitting the txn_type check includes large Credit deposits, and using >= 500 includes $500 transactions erroneously.");

  addQ('High-Budget Sci-Fi Movies', 'Easy', 'WHERE & Filtering', 'cinema_streaming',
    'Select title and budget_millions for movies in genre 1 (Sci-Fi) that cost more than 100 million.',
    ['title', 'budget_millions'], false,
    'SELECT title, budget_millions FROM movies WHERE genre_id = 1 AND budget_millions > 100;',
    'SELECT title, budget_millions FROM movies WHERE genre_id = 1 AND budget_millions > 100;',
    "Filter movies matching genre_id 1 and budget_millions strictly over 100.",
    "Combining WHERE genre_id = 1 AND budget_millions > 100 isolates Sci-Fi films whose production budget exceeded $100M, projecting title and budget_millions. Note that budget_millions is already stored in millions (so compare > 100, not > 100000000), and use > rather than >=.");

  addQ('Long Feature Films', 'Easy', 'WHERE & Filtering', 'cinema_streaming',
    'Find movies with a duration of at least 150 minutes.',
    ['title', 'duration_minutes'], false,
    'SELECT title, duration_minutes FROM movies WHERE duration_minutes >= 150;',
    'SELECT title, duration_minutes FROM movies WHERE duration_minutes >= 150;',
    "Filter movies using an inclusive greater-than-or-equal comparison on duration_minutes.",
    "WHERE duration_minutes >= 150 selects all films running 150 minutes or longer while projecting title and duration_minutes. Using strictly > 150 is a common off-by-one bug when the requirement says 'at least 150 minutes'.");

  addQ('Thick Books Filter', 'Easy', 'WHERE & Filtering', 'library_system',
    "Find books in the 'Tech' or 'Fiction' genres that have more than 400 pages.",
    ['title', 'genre', 'pages'], false,
    "SELECT title, genre, pages FROM books WHERE genre IN ('Tech', 'Fiction') AND pages > 400;",
    "SELECT title, genre, pages FROM books WHERE genre IN ('Tech', 'Fiction') AND pages > 400;",
    "Pair an IN list on genre with a greater-than comparison on pages using AND.",
    "Combining WHERE genre IN ('Tech', 'Fiction') AND pages > 400 selects books matching either literary genre while also exceeding 400 pages. Notice how using IN avoids the operator precedence trap of writing genre = 'Tech' OR genre = 'Fiction' AND pages > 400 without parentheses, where AND binds tighter than OR and drops the page filter on Tech books.");

  addQ('Late Fee Incurred Loans', 'Easy', 'WHERE & Filtering', 'library_system',
    'List all loan_ids, member_ids, and late_fee amounts where late_fee is greater than 0.',
    ['loan_id', 'member_id', 'late_fee'], false,
    'SELECT loan_id, member_id, late_fee FROM book_loans WHERE late_fee > 0;',
    'SELECT loan_id, member_id, late_fee FROM book_loans WHERE late_fee > 0;',
    "Filter book_loans where late_fee is strictly positive.",
    "Applying WHERE late_fee > 0 over book_loans isolates returned or overdue loans that accrued penalty fees while projecting loan_id, member_id, and late_fee. Filtering > 0 avoids returning loans with a zero fee (0.0) or NULL late_fee. Double-check column selection so you include all three required columns.");

  addQ('Organic Acquisition Users', 'Easy', 'WHERE & Filtering', 'saas_analytics',
    "Find users whose acquisition utm_source was 'organic' or 'google'.",
    ['user_id', 'email', 'utm_source'], false,
    "SELECT user_id, email, utm_source FROM users WHERE utm_source IN ('organic', 'google');",
    "SELECT user_id, email, utm_source FROM users WHERE utm_source IN ('organic', 'google');",
    "Use the IN operator on utm_source to match 'organic' or 'google'.",
    "WHERE utm_source IN ('organic', 'google') filters the users table to accounts acquired through either organic search or Google channels. Using IN is cleaner than chaining OR predicates, whereas writing utm_source = 'organic' AND utm_source = 'google' is impossible for a single row and returns zero records.");

  addQ('Reorder Alert Inventory', 'Easy', 'WHERE & Filtering', 'logistics_supply',
    'Identify all inventory items where the quantity_on_hand is less than or equal to the reorder_level.',
    ['item_name', 'quantity_on_hand', 'reorder_level'], false,
    'SELECT item_name, quantity_on_hand, reorder_level FROM inventory WHERE quantity_on_hand <= reorder_level;',
    'SELECT item_name, quantity_on_hand, reorder_level FROM inventory WHERE quantity_on_hand <= reorder_level;',
    "Compare quantity_on_hand directly against reorder_level using <= in the WHERE clause.",
    "A column-to-column comparison (WHERE quantity_on_hand <= reorder_level) checks each inventory row's current stock against its own threshold rather than a fixed constant. Using <= includes items sitting right on their reorder point as well as strictly below it; using < alone misses items that just hit reorder_level.");

  // ==========================================
  // TOPIC 3: Sorting & Pagination (18)
  // ==========================================
  addQ('Top 3 Highest Paid Employees', 'Easy', 'Sorting & Pagination', 'company_hr',
    'Retrieve the first name, last name, and salary of the top 3 highest earning employees, ordered descending by salary.',
    ['first_name', 'last_name', 'salary'], true,
    'SELECT first_name, last_name, salary FROM employees ORDER BY salary DESC LIMIT 3;',
    'SELECT first_name, last_name, salary FROM employees ORDER BY salary DESC LIMIT 3;',
    "Sort employees by salary descending and cap the output to 3 rows with LIMIT.",
    "Combining ORDER BY salary DESC with LIMIT 3 sorts all employees from highest to lowest compensation and keeps the top three records. Leaving out DESC defaults to ascending order and returns the three lowest salaries instead. If tied third-place salaries needed to all appear, DENSE_RANK() in a CTE would be the alternative over LIMIT.");

  addQ('Most Recent Hires', 'Easy', 'Sorting & Pagination', 'company_hr',
    'List the 5 most recently hired employees, ordered by hire_date descending.',
    ['first_name', 'last_name', 'hire_date'], true,
    'SELECT first_name, last_name, hire_date FROM employees ORDER BY hire_date DESC LIMIT 5;',
    'SELECT first_name, last_name, hire_date FROM employees ORDER BY hire_date DESC LIMIT 5;',
    "Order employees chronologically newest-first on hire_date and limit to 5 rows.",
    "Because hire_date is stored in ISO 8601 format (YYYY-MM-DD), ORDER BY hire_date DESC places the most recent hires at the top before LIMIT 5 truncates the result set. Omitting DESC sorts oldest hires first. Using LIMIT without ORDER BY returns five arbitrary rows rather than the latest five.");

  addQ('Alphabetical Employee Directory', 'Easy', 'Sorting & Pagination', 'company_hr',
    'List all employees ordered alphabetically by last_name ascending, and by first_name ascending as a tiebreaker.',
    ['last_name', 'first_name', 'salary'], true,
    'SELECT last_name, first_name, salary FROM employees ORDER BY last_name ASC, first_name ASC;',
    'SELECT last_name, first_name, salary FROM employees ORDER BY last_name ASC, first_name ASC;',
    "List both last_name and first_name ascending in the ORDER BY clause separated by a comma.",
    "Multi-column sorting via ORDER BY last_name ASC, first_name ASC sorts primarily by surname and uses first_name only to break ties among employees sharing a last name. Notice that ASC is SQL's default sort direction, though writing it explicitly clarifies intent. Reversing the column order sorts by first name instead of surname.");

  addQ('Most Expensive Products', 'Easy', 'Sorting & Pagination', 'ecommerce',
    'Find the top 5 most expensive products in our catalog, ordered by price descending.',
    ['name', 'price'], true,
    'SELECT name, price FROM products ORDER BY price DESC LIMIT 5;',
    'SELECT name, price FROM products ORDER BY price DESC LIMIT 5;',
    "Sort products from highest price to lowest and keep the first 5 rows.",
    "ORDER BY price DESC LIMIT 5 ranks products from priciest to least expensive and returns the top five catalog items. Always put ORDER BY before LIMIT—placing LIMIT in a subquery before sorting or omitting DESC produces incorrect results. Remember this includes inactive products too unless filtered.");

  addQ('Cheapest Active Products', 'Easy', 'Sorting & Pagination', 'ecommerce',
    'Find the 3 lowest priced active products, ordered by price ascending.',
    ['name', 'price'], true,
    'SELECT name, price FROM products WHERE is_active = 1 ORDER BY price ASC LIMIT 3;',
    'SELECT name, price FROM products WHERE is_active = 1 ORDER BY price ASC LIMIT 3;',
    "Filter for active products first, then sort by price ascending and limit to 3 rows.",
    "Applying WHERE is_active = 1 narrows the catalog to active items before ORDER BY price ASC LIMIT 3 selects the three least expensive active products. Remember SQL clause order: WHERE always precedes ORDER BY, and ORDER BY precedes LIMIT. Forgetting is_active = 1 lets discontinued items slip into the top three.");

  addQ('Product Pagination Offset', 'Easy', 'Sorting & Pagination', 'ecommerce',
    'Paginate through products: fetch 3 products skipping the first 3 products, ordered by product_id ascending.',
    ['product_id', 'name', 'price'], true,
    'SELECT product_id, name, price FROM products ORDER BY product_id ASC LIMIT 3 OFFSET 3;',
    'SELECT product_id, name, price FROM products ORDER BY product_id ASC LIMIT 3 OFFSET 3;',
    "Sort products by product_id ascending and pair LIMIT 3 with OFFSET 3 to fetch page two.",
    "Offset pagination pairs ORDER BY product_id ASC with LIMIT 3 OFFSET 3 so the database skips the first three products and returns rows 4 through 6. Always specify a deterministic ORDER BY whenever using LIMIT and OFFSET, because row order without ORDER BY is not guaranteed across queries. Note that on large tables, keyset pagination (WHERE product_id > last_seen_id LIMIT 3) scales better than high OFFSET values.");

  addQ('Largest Customer Orders', 'Easy', 'Sorting & Pagination', 'ecommerce',
    'List the top 4 largest orders by total_amount in descending order.',
    ['order_id', 'customer_id', 'total_amount'], true,
    'SELECT order_id, customer_id, total_amount FROM orders ORDER BY total_amount DESC LIMIT 4;',
    'SELECT order_id, customer_id, total_amount FROM orders ORDER BY total_amount DESC LIMIT 4;',
    "Order orders by total_amount descending and cap the result to 4 rows.",
    "Sorting the orders table with ORDER BY total_amount DESC LIMIT 4 returns the four highest-value orders alongside order_id, customer_id, and total_amount. Note that no status filter was requested, so filtering to Completed orders by assumption would skew the top four. Keep DESC explicit so smallest orders are not returned.");

  addQ('Highest Scoring Enrollments', 'Easy', 'Sorting & Pagination', 'university',
    'Find the top 5 highest student grade scores in enrollments, ordered by grade_score descending.',
    ['student_id', 'course_id', 'grade_score'], true,
    'SELECT student_id, course_id, grade_score FROM enrollments ORDER BY grade_score DESC LIMIT 5;',
    'SELECT student_id, course_id, grade_score FROM enrollments ORDER BY grade_score DESC LIMIT 5;',
    "Sort enrollments by grade_score highest-first and limit output to 5 rows.",
    "ORDER BY grade_score DESC LIMIT 5 orders all enrollment records from highest exam score downward and returns the top five rows. Projecting student_id, course_id, and grade_score keeps the leaderboard concise without needing joins. Omitting DESC is the primary error that returns the five lowest scores.");

  addQ('Professors Ordered by Salary', 'Easy', 'Sorting & Pagination', 'university',
    'List all professors ordered from highest paid to lowest paid.',
    ['name', 'salary'], true,
    'SELECT name, salary FROM professors ORDER BY salary DESC;',
    'SELECT name, salary FROM professors ORDER BY salary DESC;',
    "Sort professors by salary in descending order.",
    "Adding ORDER BY salary DESC after SELECT name, salary FROM professors arranges faculty compensation from highest to lowest without limiting row count. SQL defaults to ascending order when no direction keyword is provided, so omitting DESC sorts lowest paid first.");

  addQ('Highest Account Balances', 'Easy', 'Sorting & Pagination', 'fintech_banking',
    'Select the top 3 highest account balances, ordered by balance descending.',
    ['customer_name', 'account_type', 'balance'], true,
    'SELECT customer_name, account_type, balance FROM accounts ORDER BY balance DESC LIMIT 3;',
    'SELECT customer_name, account_type, balance FROM accounts ORDER BY balance DESC LIMIT 3;',
    "Sort accounts by balance descending and return the top 3 rows.",
    "ORDER BY balance DESC LIMIT 3 surfaces the three largest account balances along with customer_name and account_type. Remember that ORDER BY operates on the whole accounts table before LIMIT slices the top three rows. Avoid adding WHERE status = 'Active' here since all accounts are requested.");

  addQ('Most Recent Transactions', 'Easy', 'Sorting & Pagination', 'fintech_banking',
    'Find the 5 most recent transactions, ordered by txn_date descending.',
    ['txn_id', 'amount', 'txn_date'], true,
    'SELECT txn_id, amount, txn_date FROM transactions ORDER BY txn_date DESC LIMIT 5;',
    'SELECT txn_id, amount, txn_date FROM transactions ORDER BY txn_date DESC LIMIT 5;',
    "Order transactions newest-first by txn_date and restrict to 5 rows.",
    "Sorting ISO 8601 timestamps via ORDER BY txn_date DESC places the latest transactions first so LIMIT 5 builds a five-item recent activity feed. Leaving out DESC returns the five oldest transactions from the start of the ledger.");

  addQ('Longest Movies', 'Easy', 'Sorting & Pagination', 'cinema_streaming',
    'Find the 3 longest movies by duration_minutes in descending order.',
    ['title', 'duration_minutes'], true,
    'SELECT title, duration_minutes FROM movies ORDER BY duration_minutes DESC LIMIT 3;',
    'SELECT title, duration_minutes FROM movies ORDER BY duration_minutes DESC LIMIT 3;',
    "Sort movies by duration_minutes descending and take the first 3 rows.",
    "ORDER BY duration_minutes DESC LIMIT 3 finds the three longest films in the catalog while projecting title and duration_minutes. Verify the exact column name duration_minutes, and include DESC so shortest films do not appear at the top.");

  addQ('Top Box Office Grossing Films', 'Easy', 'Sorting & Pagination', 'cinema_streaming',
    'Retrieve the top 4 movies with the highest box office revenue, ordered descending by box_office_millions.',
    ['title', 'box_office_millions'], true,
    'SELECT title, box_office_millions FROM movies ORDER BY box_office_millions DESC LIMIT 4;',
    'SELECT title, box_office_millions FROM movies ORDER BY box_office_millions DESC LIMIT 4;',
    "Order movies by box_office_millions descending and cap output to 4 rows.",
    "Using ORDER BY box_office_millions DESC LIMIT 4 returns the four highest-grossing titles in movies without needing joins or aggregation. Remember that SQLite evaluates ORDER BY before LIMIT, ensuring the true top four rows are selected rather than four arbitrary rows.");

  addQ('Longest Books by Page Count', 'Easy', 'Sorting & Pagination', 'library_system',
    'List the top 3 books with the most pages, ordered by pages descending.',
    ['title', 'pages'], true,
    'SELECT title, pages FROM books ORDER BY pages DESC LIMIT 3;',
    'SELECT title, pages FROM books ORDER BY pages DESC LIMIT 3;',
    "Sort books by pages descending and keep the top 3 rows.",
    "ORDER BY pages DESC LIMIT 3 arranges books from highest page count to lowest and returns title and pages for the three longest titles. Leaving out DESC reverses the list and outputs the three shortest books instead.");

  addQ('Recent User Signups', 'Easy', 'Sorting & Pagination', 'saas_analytics',
    'List the 4 most recently registered users, ordered by signup_date descending.',
    ['email', 'signup_date'], true,
    'SELECT email, signup_date FROM users ORDER BY signup_date DESC LIMIT 4;',
    'SELECT email, signup_date FROM users ORDER BY signup_date DESC LIMIT 4;',
    "Order users by signup_date descending and limit results to 4 rows.",
    "Sorting users with ORDER BY signup_date DESC orders registrations newest-first so LIMIT 4 returns the four most recent platform signups with email and signup_date. Omitting DESC sorts earliest signups first.");

  addQ('Most Expensive Subscriptions', 'Easy', 'Sorting & Pagination', 'saas_analytics',
    'Find subscriptions ordered by monthly_price descending, then by start_date ascending.',
    ['user_id', 'plan_name', 'monthly_price'], true,
    'SELECT user_id, plan_name, monthly_price FROM subscriptions ORDER BY monthly_price DESC, start_date ASC;',
    'SELECT user_id, plan_name, monthly_price FROM subscriptions ORDER BY monthly_price DESC, start_date ASC;',
    "Sort subscriptions by monthly_price descending first, then start_date ascending as tie-breaker.",
    "Multi-column sorting via ORDER BY monthly_price DESC, start_date ASC arranges higher-tier plans first and breaks price ties by placing earlier start dates ahead of newer ones. Notice each column in ORDER BY takes its own independent direction keyword—forgetting ASC or DESC per column can cause mixed-direction misunderstandings.");

  addQ('Highest Cost Shipments', 'Easy', 'Sorting & Pagination', 'logistics_supply',
    'Find the 3 most expensive shipments by shipping_cost in descending order.',
    ['shipment_id', 'carrier', 'shipping_cost'], true,
    'SELECT shipment_id, carrier, shipping_cost FROM shipments ORDER BY shipping_cost DESC LIMIT 3;',
    'SELECT shipment_id, carrier, shipping_cost FROM shipments ORDER BY shipping_cost DESC LIMIT 3;',
    "Order shipments by shipping_cost descending and cap at 3 rows.",
    "ORDER BY shipping_cost DESC LIMIT 3 identifies the three costliest shipments across the shipments table while returning shipment_id, carrier, and shipping_cost. Omitting DESC returns the cheapest three shipments instead.");

  addQ('Top Rated Suppliers', 'Easy', 'Sorting & Pagination', 'logistics_supply',
    'Select the top 3 suppliers ordered by rating descending.',
    ['supplier_name', 'country', 'rating'], true,
    'SELECT supplier_name, country, rating FROM suppliers ORDER BY rating DESC LIMIT 3;',
    'SELECT supplier_name, country, rating FROM suppliers ORDER BY rating DESC LIMIT 3;',
    "Sort suppliers by rating descending and limit to the top 3 rows.",
    "Using ORDER BY rating DESC LIMIT 3 surfaces the three highest-rated vendor partners alongside supplier_name, country, and rating. Leaving out DESC ranks lowest-rated suppliers first.");

  // ==========================================
  // TOPIC 4: Aggregate Functions (18)
  // ==========================================
  addQ('Total Company Payroll', 'Easy', 'Aggregate Functions', 'company_hr',
    'Calculate the total annual base salary paid to all active employees combined.',
    ['total_payroll'], false,
    "SELECT SUM(salary) AS total_payroll FROM employees WHERE status = 'Active';",
    "SELECT SUM(salary) AS total_payroll FROM employees WHERE status = 'Active';",
    "Filter employees to Active status and apply the SUM() aggregate function to salary.",
    "Applying SUM(salary) with WHERE status = 'Active' sums annual base compensation across all active employees into a single summary row aliased total_payroll. Filtering status = 'Active' before aggregation excludes inactive staff from payroll totals. Note that SUM() skips NULL values automatically if any existed, and omitting the AS total_payroll alias leaves an expression column name.");

  addQ('Average Employee Salary', 'Easy', 'Aggregate Functions', 'company_hr',
    'Compute the average salary across all active employees.',
    ['avg_salary'], false,
    "SELECT AVG(salary) AS avg_salary FROM employees WHERE status = 'Active';",
    "SELECT AVG(salary) AS avg_salary FROM employees WHERE status = 'Active';",
    "Filter for Active employees and aggregate salary with AVG().",
    "Filtering WHERE status = 'Active' isolates current employees before AVG(salary) calculates their arithmetic mean salary as avg_salary. Unlike SUM() / COUNT(*), AVG(salary) ignores NULL salaries in both numerator and denominator automatically. Forgetting the active status filter skews the mean with departed employees.");

  addQ('Salary Range Spread', 'Easy', 'Aggregate Functions', 'company_hr',
    'Find the minimum salary and maximum salary currently paid across the entire employee directory.',
    ['min_salary', 'max_salary'], false,
    'SELECT MIN(salary) AS min_salary, MAX(salary) AS max_salary FROM employees;',
    'SELECT MIN(salary) AS min_salary, MAX(salary) AS max_salary FROM employees;',
    "Compute both MIN(salary) and MAX(salary) in a single SELECT over employees.",
    "Calling MIN(salary) and MAX(salary) in the same SELECT list extracts the lowest and highest salaries across the employees table in a single scan. Querying both extremes together avoids running two separate ORDER BY ... LIMIT 1 queries. Remember to alias both columns as min_salary and max_salary to match required output headers.");

  addQ('Total Count of Active Staff', 'Easy', 'Aggregate Functions', 'company_hr',
    'Count how many employees are currently Active.',
    ['active_count'], false,
    "SELECT COUNT(*) AS active_count FROM employees WHERE status = 'Active';",
    "SELECT COUNT(*) AS active_count FROM employees WHERE status = 'Active';",
    "Filter employees to Active status and count the matching rows.",
    "Applying COUNT(*) alongside WHERE status = 'Active' counts all active employee rows in a single pass and aliases the result as active_count. Unlike COUNT(column), COUNT(*) counts every row passing the WHERE clause regardless of NULL fields in optional columns like manager_id. Forgetting the status filter returns the total headcount including inactive employees.");

  addQ('Total Inventory Units Available', 'Easy', 'Aggregate Functions', 'ecommerce',
    'Calculate the total stock_quantity across all active products.',
    ['total_stock'], false,
    'SELECT SUM(stock_quantity) AS total_stock FROM products WHERE is_active = 1;',
    'SELECT SUM(stock_quantity) AS total_stock FROM products WHERE is_active = 1;',
    "Filter active products using is_active = 1 and sum their stock_quantity.",
    "Filtering WHERE is_active = 1 before calling SUM(stock_quantity) totals available inventory units across active catalog items as total_stock. Remember that COUNT(*) would count product SKUs rather than summing physical units on hand. Omitting is_active = 1 lets discontinued stock enter the total.");

  addQ('Average Product Price', 'Easy', 'Aggregate Functions', 'ecommerce',
    'Calculate the average price of active products in our store.',
    ['average_price'], false,
    'SELECT AVG(price) AS average_price FROM products WHERE is_active = 1;',
    'SELECT AVG(price) AS average_price FROM products WHERE is_active = 1;',
    "Filter to active products and apply AVG() to the price column.",
    "WHERE is_active = 1 restricts the scan to active items so AVG(price) computes their mean selling price as average_price. Because AVG() skips NULLs automatically, any product with an unset price would not pull the average toward zero. Always verify the output alias matches average_price.");

  addQ('Total Gross Revenue from Orders', 'Easy', 'Aggregate Functions', 'ecommerce',
    'Calculate total revenue generated from all Completed orders.',
    ['gross_revenue'], false,
    "SELECT SUM(total_amount) AS gross_revenue FROM orders WHERE status = 'Completed';",
    "SELECT SUM(total_amount) AS gross_revenue FROM orders WHERE status = 'Completed';",
    "Filter orders by Completed status and sum total_amount.",
    "Filtering WHERE status = 'Completed' before computing SUM(total_amount) aggregates total cleared revenue as gross_revenue. Including pending or cancelled orders by omitting the WHERE filter is a frequent reporting error that overstates realized sales.");

  addQ('Average Customer Review Rating', 'Easy', 'Aggregate Functions', 'ecommerce',
    'Find the average rating score across all customer reviews.',
    ['avg_rating'], false,
    'SELECT AVG(rating) AS avg_rating FROM reviews;',
    'SELECT AVG(rating) AS avg_rating FROM reviews;',
    "Compute the arithmetic mean across all rows in reviews using AVG().",
    "Calling AVG(rating) across the reviews table computes the overall mean satisfaction score as avg_rating in one table scan. Because no filtering or per-product grouping is requested, omitting GROUP BY collapses the entire table into a single average row. Watch out for accidentally naming the column score instead of rating.");

  addQ('Total Enrolled Student Instances', 'Easy', 'Aggregate Functions', 'university',
    'Count the total number of course enrollments recorded.',
    ['total_enrollments'], false,
    'SELECT COUNT(*) AS total_enrollments FROM enrollments;',
    'SELECT COUNT(*) AS total_enrollments FROM enrollments;',
    "Count every row in the enrollments table using COUNT(*).",
    "SELECT COUNT(*) AS total_enrollments FROM enrollments counts every enrollment row in the table without requiring a WHERE clause or grouping. Using COUNT(DISTINCT student_id) instead is a common mistake that counts unique students rather than total course enrollments.");

  addQ('Average Student Grade Score', 'Easy', 'Aggregate Functions', 'university',
    'Find the average grade_score across all enrollments.',
    ['avg_score'], false,
    'SELECT AVG(grade_score) AS avg_score FROM enrollments;',
    'SELECT AVG(grade_score) AS avg_score FROM enrollments;',
    "Aggregate grade_score across the enrollments table with AVG().",
    "Applying AVG(grade_score) over enrollments returns the institution-wide average grade score as avg_score. AVG() divides the sum of non-null grade_score values by the count of non-null scores, ignoring any ungraded NULL entries automatically.");

  addQ('Total Banking Deposits Balance', 'Easy', 'Aggregate Functions', 'fintech_banking',
    'Find the total sum of balances across all Active accounts.',
    ['total_deposits'], false,
    "SELECT SUM(balance) AS total_deposits FROM accounts WHERE status = 'Active';",
    "SELECT SUM(balance) AS total_deposits FROM accounts WHERE status = 'Active';",
    "Filter accounts by Active status and sum the balance column.",
    "Filtering WHERE status = 'Active' excludes inactive or closed accounts before SUM(balance) totals institution deposits as total_deposits. Verify that 'Active' uses an uppercase A, because SQLite text comparisons are case-sensitive.");

  addQ('Total Debit Transaction Volume', 'Easy', 'Aggregate Functions', 'fintech_banking',
    'Calculate the total dollar sum of all non-fraudulent Debit transactions.',
    ['total_debit_volume'], false,
    "SELECT SUM(amount) AS total_debit_volume FROM transactions WHERE txn_type = 'Debit' AND is_fraud = 0;",
    "SELECT SUM(amount) AS total_debit_volume FROM transactions WHERE txn_type = 'Debit' AND is_fraud = 0;",
    "Filter transactions for Debit type and non-fraud flag (is_fraud = 0) before summing amount.",
    "Combining WHERE txn_type = 'Debit' AND is_fraud = 0 isolates legitimate debit spending before SUM(amount) aggregates total_debit_volume. Forgetting is_fraud = 0 mixes fraudulent charges into valid spend, and using OR instead of AND lets non-fraudulent Credit deposits enter the sum.");

  addQ('Total Film Box Office Gross', 'Easy', 'Aggregate Functions', 'cinema_streaming',
    'Calculate the cumulative box office gross (in millions) for all catalog movies.',
    ['total_box_office'], false,
    'SELECT SUM(box_office_millions) AS total_box_office FROM movies;',
    'SELECT SUM(box_office_millions) AS total_box_office FROM movies;',
    "Apply SUM() to box_office_millions across the entire movies table.",
    "SUM(box_office_millions) totals theatrical revenue across all rows in movies and projects a single value aliased total_box_office. Since box_office_millions is already recorded in millions, no unit conversion factor is needed. A common mistake is counting rows or grouping by genre_id when a single catalog-wide sum is required.");

  addQ('Average Film Duration', 'Easy', 'Aggregate Functions', 'cinema_streaming',
    'Calculate the average movie duration in minutes.',
    ['avg_duration'], false,
    'SELECT AVG(duration_minutes) AS avg_duration FROM movies;',
    'SELECT AVG(duration_minutes) AS avg_duration FROM movies;',
    "Compute the mean of duration_minutes across the movies table using AVG().",
    "Applying AVG(duration_minutes) on movies computes the mean runtime in minutes across all catalog films as avg_duration. Remember not to use COUNT() or SUM(), and check the column name duration_minutes rather than length or runtime.");

  addQ('Total Book Physical Copies', 'Easy', 'Aggregate Functions', 'library_system',
    'Calculate the total count of physical book copies owned across the entire library catalog.',
    ['total_copies'], false,
    'SELECT SUM(copies_total) AS total_copies FROM books;',
    'SELECT SUM(copies_total) AS total_copies FROM books;',
    "Sum copies_total across all rows in the books table.",
    "Using SUM(copies_total) over books adds up physical inventory across every catalog title and aliases the result as total_copies. Counting rows with COUNT(*) instead of summing copies_total is a common mistake that counts distinct titles rather than total physical books owned.");

  addQ('Monthly Recurring Revenue (MRR)', 'Easy', 'Aggregate Functions', 'saas_analytics',
    'Calculate the total Monthly Recurring Revenue (MRR) from all currently active subscriptions.',
    ['mrr'], false,
    "SELECT SUM(monthly_price) AS mrr FROM subscriptions WHERE status = 'active';",
    "SELECT SUM(monthly_price) AS mrr FROM subscriptions WHERE status = 'active';",
    "Filter subscriptions to lowercase 'active' status and sum monthly_price.",
    "Filtering WHERE status = 'active' excludes churned or trial subscriptions before SUM(monthly_price) computes total Monthly Recurring Revenue as mrr. Pay attention to lowercase 'active' in subscriptions, as capitalized 'Active' returns NULL (or zero matches) due to SQLite case sensitivity.");

  addQ('Total Registered SaaS Users', 'Easy', 'Aggregate Functions', 'saas_analytics',
    'Count how many total users have signed up on the platform.',
    ['total_users'], false,
    'SELECT COUNT(*) AS total_users FROM users;',
    'SELECT COUNT(*) AS total_users FROM users;',
    "Count total rows in the users table using COUNT(*).",
    "SELECT COUNT(*) AS total_users FROM users scans the users table and returns a single row containing total registered accounts. Counting COUNT(*) avoids omitting rows if any optional profile attribute happens to be NULL, unlike COUNT(optional_column).");

  addQ('Total Freight Shipping Spend', 'Easy', 'Aggregate Functions', 'logistics_supply',
    'Find the total shipping_cost spent across all shipments.',
    ['total_shipping_spend'], false,
    'SELECT SUM(shipping_cost) AS total_shipping_spend FROM shipments;',
    'SELECT SUM(shipping_cost) AS total_shipping_spend FROM shipments;',
    "Apply SUM() to shipping_cost across the shipments table.",
    "SUM(shipping_cost) adds freight charges across every row in shipments into a single total aliased total_shipping_spend. Because no status filter is requested, all shipments—whether delivered, delayed, or in transit—are included in total spend.");

  // ==========================================
  // TOPIC 5: GROUP BY & HAVING (18)
  // ==========================================
  addQ('Headcount by Department', 'Medium', 'GROUP BY & HAVING', 'company_hr',
    'Calculate the number of employees in each department (dept_id).',
    ['dept_id', 'employee_count'], false,
    'SELECT dept_id, COUNT(*) AS employee_count FROM employees GROUP BY dept_id;',
    'SELECT dept_id, COUNT(*) AS employee_count FROM employees GROUP BY dept_id;',
    "Group the employees table by department identifier and count the rows in each group.",
    "Using GROUP BY dept_id collapses rows sharing the same department into one summary row per group so COUNT(*) returns the headcount for each department. This is the foundational pattern for segmented aggregation in SQL. A common mistake is selecting non-aggregated employee columns like first_name alongside COUNT(*) without grouping by them, or using COUNT(dept_id) unnecessarily when COUNT(*) counts all employee rows directly.");

  addQ('Average Salary by Department', 'Medium', 'GROUP BY & HAVING', 'company_hr',
    'Find the average salary for each department, including only active employees.',
    ['dept_id', 'avg_salary'], false,
    "SELECT dept_id, AVG(salary) AS avg_salary FROM employees WHERE status = 'Active' GROUP BY dept_id;",
    "SELECT dept_id, AVG(salary) AS avg_salary FROM employees WHERE status = 'Active' GROUP BY dept_id;",
    "Filter for Active employees before grouping by department and averaging their salaries.",
    "Filtering WHERE status = 'Active' removes inactive employees before GROUP BY dept_id buckets the remaining rows and AVG(salary) computes each department's mean pay. Understanding SQL clause execution order is key here: WHERE filters individual rows prior to grouping, whereas HAVING filters groups afterward. Putting status = 'Active' inside HAVING fails unless status is in GROUP BY, and omitting the filter mixes departed staff into active payroll averages.");

  addQ('Departments with More than 3 Employees', 'Medium', 'GROUP BY & HAVING', 'company_hr',
    'Find department IDs that employ strictly more than 3 staff members.',
    ['dept_id', 'headcount'], false,
    'SELECT dept_id, COUNT(*) AS headcount FROM employees GROUP BY dept_id HAVING COUNT(*) > 3;',
    'SELECT dept_id, COUNT(*) AS headcount FROM employees GROUP BY dept_id HAVING COUNT(*) > 3;',
    "Group employees by department and apply a post-aggregation group filter for counts above 3.",
    "This query groups employees by dept_id, counts rows per group with COUNT(*), and uses HAVING COUNT(*) > 3 to retain only departments with more than three employees. Because WHERE runs before GROUP BY, group-level conditions on aggregate results must go in HAVING. A common alternative for filtering aggregates is wrapping the GROUP BY query in a CTE and filtering headcount > 3 in an outer WHERE clause.");

  addQ('High Average Salary Departments', 'Medium', 'GROUP BY & HAVING', 'company_hr',
    'List department IDs whose average employee salary exceeds $80,000.',
    ['dept_id', 'avg_salary'], false,
    'SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id HAVING AVG(salary) > 80000;',
    'SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id HAVING AVG(salary) > 80000;',
    "Group employees by department and filter groups whose average salary exceeds the threshold using HAVING.",
    "Grouping employees by dept_id and applying HAVING AVG(salary) > 80000 retains only departments whose mean employee salary strictly exceeds 80,000. Both WHERE salary > 80000 and HAVING AVG(salary) > 80000 are syntactically valid, so mixing them up is a frequent mistake: WHERE filters individual high earners before averaging, while HAVING evaluates the department average after grouping.");

  addQ('Product Count by Category', 'Medium', 'GROUP BY & HAVING', 'ecommerce',
    'Find the number of products and the average price in each category_id.',
    ['category_id', 'product_count', 'avg_price'], false,
    'SELECT category_id, COUNT(*) AS product_count, AVG(price) AS avg_price FROM products GROUP BY category_id;',
    'SELECT category_id, COUNT(*) AS product_count, AVG(price) AS avg_price FROM products GROUP BY category_id;',
    "Group the products table by category_id and compute both COUNT(*) and AVG(price) in the SELECT list.",
    "Using GROUP BY category_id lets SQL compute multiple summary metrics—COUNT(*) for product_count and AVG(price) for avg_price—over each category partition in a single pass. All non-aggregated columns in SELECT must appear in GROUP BY under standard SQL rules. Note that unlike COUNT(*), AVG(price) automatically ignores NULL prices, whereas filtering by individual price should happen in WHERE if needed.");

  addQ('Customer Order Frequency', 'Medium', 'GROUP BY & HAVING', 'ecommerce',
    'Find customer IDs who have placed more than 1 order.',
    ['customer_id', 'order_count'], false,
    'SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;',
    'SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;',
    "Group orders by customer_id, count orders per group, and keep customers with more than one order.",
    "Grouping the orders table by customer_id calculates each customer's order_count via COUNT(*), and HAVING COUNT(*) > 1 isolates repeat customers with at least two orders. Filtering COUNT(*) in WHERE triggers an aggregate-in-WHERE error because row counts per customer only exist after grouping. Alternatively, you could filter in an outer query over a CTE or use EXISTS with a self-join to detect a second distinct order_id.");

  addQ('Order Revenue by Status', 'Medium', 'GROUP BY & HAVING', 'ecommerce',
    'Calculate total revenue and order count for each order status.',
    ['status', 'total_revenue', 'num_orders'], false,
    'SELECT status, SUM(total_amount) AS total_revenue, COUNT(*) AS num_orders FROM orders GROUP BY status;',
    'SELECT status, SUM(total_amount) AS total_revenue, COUNT(*) AS num_orders FROM orders GROUP BY status;',
    "Group the orders table by status and aggregate both total revenue and order count.",
    "Applying GROUP BY status partitions the orders table by lifecycle state so SUM(total_amount) and COUNT(*) summarize revenue and order volume for each status. Including both metrics in one grouped query avoids scanning the orders table separately per status. A common mistake is filtering WHERE status = 'Completed' when a breakdown across all statuses is requested, or using COUNT(total_amount) instead of COUNT(*) if nullable totals existed.");

  addQ('Categories with At Least 3 Products', 'Medium', 'GROUP BY & HAVING', 'ecommerce',
    'List category IDs having at least 3 products in inventory.',
    ['category_id'], false,
    'SELECT category_id FROM products GROUP BY category_id HAVING COUNT(*) >= 3;',
    'SELECT category_id FROM products GROUP BY category_id HAVING COUNT(*) >= 3;',
    "Group products by category_id and retain only categories meeting the minimum product count in HAVING.",
    "Grouping products by category_id and filtering with HAVING COUNT(*) >= 3 identifies categories containing at least three products without needing to project the count column in SELECT. Even when an aggregate is absent from SELECT, HAVING can still evaluate COUNT(*) over each group. A common mistake is using strictly greater (>) instead of >= or placing COUNT(*) inside WHERE.");

  addQ('Student Count by Major', 'Medium', 'GROUP BY & HAVING', 'university',
    'Count how many students are enrolled under each major.',
    ['major', 'student_count'], false,
    'SELECT major, COUNT(*) AS student_count FROM students GROUP BY major;',
    'SELECT major, COUNT(*) AS student_count FROM students GROUP BY major;',
    "Group the students table by major and count the students in each group.",
    "Using GROUP BY major with COUNT(*) aggregates enrollment counts across each academic major in a single table scan. Because major is the grouping key, every distinct major present in students appears once with its corresponding student_count. Note that majors with zero enrolled students in a separate catalog would not appear here because there is only one students table to group; also watch for inconsistent capitalization in text keys if data were unnormalized.");

  addQ('Average Grade by Course', 'Medium', 'GROUP BY & HAVING', 'university',
    'Calculate the average grade_score for each course_id in enrollments.',
    ['course_id', 'avg_score'], false,
    'SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id;',
    'SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id;',
    "Group enrollments by course_id and calculate the mean grade_score per group.",
    "Grouping the enrollments table by course_id enables AVG(grade_score) to calculate the mean grade across all enrolled students for each course. AVG() ignores any NULL grade_score entries automatically while summing non-null scores divided by their count. A common mistake is forgetting GROUP BY course_id when selecting course_id alongside AVG(grade_score), which causes SQLite to return a single arbitrary course_id with the global average.");

  addQ('Courses with Low Average Grades', 'Medium', 'GROUP BY & HAVING', 'university',
    'Find course IDs whose average grade score is strictly below 85.0.',
    ['course_id', 'avg_score'], false,
    'SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id HAVING AVG(grade_score) < 85.0;',
    'SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id HAVING AVG(grade_score) < 85.0;',
    "Group enrollments by course_id and use HAVING to keep courses whose average score is under 85.0.",
    "This query groups enrollments by course_id and uses HAVING AVG(grade_score) < 85.0 to filter for courses with lower average grades while returning both course_id and avg_score. Using WHERE grade_score < 85.0 instead of HAVING is a frequent mistake because it discards high individual grades before averaging, falsely flagging courses whose true class average is 85 or higher. Wrapping the grouped averages in a CTE and filtering in the outer WHERE works as an equivalent alternative.");

  addQ('Account Count by Type', 'Medium', 'GROUP BY & HAVING', 'fintech_banking',
    'Count the number of accounts and total balance for each account_type.',
    ['account_type', 'num_accounts', 'total_balance'], false,
    'SELECT account_type, COUNT(*) AS num_accounts, SUM(balance) AS total_balance FROM accounts GROUP BY account_type;',
    'SELECT account_type, COUNT(*) AS num_accounts, SUM(balance) AS total_balance FROM accounts GROUP BY account_type;',
    "Group accounts by account_type and compute both row count and summed balance per type.",
    "Grouping the accounts table by account_type pairs COUNT(*) and SUM(balance) to report how many accounts and how much capital sit in each account tier. Returning multiple aggregates in one GROUP BY pass is cleaner and faster than running separate filtered queries per account_type. Watch out for using COUNT(balance) instead of COUNT(*) if nullable balances were ever introduced, or accidentally filtering to a single account_type.");

  addQ('High Activity Accounts', 'Medium', 'GROUP BY & HAVING', 'fintech_banking',
    'Find account IDs that have made at least 3 transactions.',
    ['account_id', 'txn_count'], false,
    'SELECT account_id, COUNT(*) AS txn_count FROM transactions GROUP BY account_id HAVING COUNT(*) >= 3;',
    'SELECT account_id, COUNT(*) AS txn_count FROM transactions GROUP BY account_id HAVING COUNT(*) >= 3;',
    "Group transactions by account_id and filter groups meeting the minimum transaction count after aggregation.",
    "Grouping transactions by account_id calculates each account's activity via COUNT(*), and HAVING COUNT(*) >= 3 retains only accounts with three or more transactions. Remember that HAVING evaluates group-level aggregates after GROUP BY, whereas WHERE filters individual rows before grouping. A common mistake is using strictly greater (>) instead of >= or trying to reference COUNT(*) inside WHERE.");

  addQ('Movie Count by Genre', 'Medium', 'GROUP BY & HAVING', 'cinema_streaming',
    'Count how many movies exist in each genre_id.',
    ['genre_id', 'movie_count'], false,
    'SELECT genre_id, COUNT(*) AS movie_count FROM movies GROUP BY genre_id;',
    'SELECT genre_id, COUNT(*) AS movie_count FROM movies GROUP BY genre_id;',
    "Group the movies table by genre_id and count the films in each group.",
    "Applying GROUP BY genre_id with COUNT(*) summarizes catalog size per genre directly from the movies table. Every distinct genre_id represented in movies produces one row with its total film count. Keep in mind that genres defined in the genres table with zero movies would not appear in this single-table query; joining from genres with a LEFT JOIN is the standard alternative when empty categories must also be listed.");

  addQ('Average Film Score by Movie', 'Medium', 'GROUP BY & HAVING', 'cinema_streaming',
    'Find the average review score for each movie_id in the ratings table.',
    ['movie_id', 'avg_score'], false,
    'SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id;',
    'SELECT movie_id, AVG(score) AS avg_score FROM ratings GROUP BY movie_id;',
    "Group ratings by movie_id and compute the arithmetic mean of score for each group.",
    "Grouping the ratings table by movie_id and applying AVG(score) computes the mean audience rating per film across all submitted reviews. AVG() sums non-null score values and divides by the count of non-null ratings for each movie_id. A frequent mistake is joining movies with ratings unnecessarily when only movie_id is requested, or forgetting GROUP BY movie_id and producing a single table-wide average.");

  addQ('Books Count by Genre', 'Medium', 'GROUP BY & HAVING', 'library_system',
    'Find the total number of book titles and total copies per genre.',
    ['genre', 'title_count', 'total_copies'], false,
    'SELECT genre, COUNT(*) AS title_count, SUM(copies_total) AS total_copies FROM books GROUP BY genre;',
    'SELECT genre, COUNT(*) AS title_count, SUM(copies_total) AS total_copies FROM books GROUP BY genre;',
    "Group the books table by genre and compute both the title count and summed copies_total per group.",
    "Using GROUP BY genre lets COUNT(*) tally distinct book titles while SUM(copies_total) adds physical inventory copies across each literary genre in a single pass. Computing both aggregates side by side avoids scanning the books table twice. A common mistake is counting copies_total instead of summing it, or grouping by book_id which prevents rolling up totals to the genre level.");

  addQ('Signups by UTM Source', 'Medium', 'GROUP BY & HAVING', 'saas_analytics',
    'Count user signups grouped by their utm_source.',
    ['utm_source', 'user_count'], false,
    'SELECT utm_source, COUNT(*) AS user_count FROM users GROUP BY utm_source;',
    'SELECT utm_source, COUNT(*) AS user_count FROM users GROUP BY utm_source;',
    "Group the users table by utm_source and count user records per channel.",
    "Grouping users by utm_source with COUNT(*) measures signup volume attributed to each marketing acquisition channel. Because COUNT(*) counts rows regardless of nullable columns, even channels with null metadata on other columns remain accurately counted. Watch out for omitting GROUP BY or adding extra non-aggregated user columns like email to SELECT, which breaks the per-channel rollup.");

  addQ('Shipments Count by Carrier', 'Medium', 'GROUP BY & HAVING', 'logistics_supply',
    'Calculate the total number of shipments and total shipping cost for each carrier.',
    ['carrier', 'shipment_count', 'total_cost'], false,
    'SELECT carrier, COUNT(*) AS shipment_count, SUM(shipping_cost) AS total_cost FROM shipments GROUP BY carrier;',
    'SELECT carrier, COUNT(*) AS shipment_count, SUM(shipping_cost) AS total_cost FROM shipments GROUP BY carrier;',
    "Group shipments by carrier and calculate both row count and summed shipping_cost.",
    "Grouping the shipments table by carrier combines COUNT(*) for shipment_count and SUM(shipping_cost) for total_cost in one aggregate pass. All columns in SELECT that are not inside an aggregate function must match the GROUP BY key. A common mistake is filtering to Delivered shipments only when the prompt asks for all shipments across every carrier.");

  // Topics 8 - 19 will be loaded via chained modules
  require('./questions_part2.cjs')(addQ);
};
