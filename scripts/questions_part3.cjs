module.exports = function(addQ) {
  // ==========================================
  // TOPIC 11: NULL Handling & Coalesce (16)
  // ==========================================
  addQ('Top Executives Without Managers', 'Easy', 'NULL Handling & Coalesce', 'company_hr',
    'Find employees who have no direct manager assigned (missing manager_id).',
    ['emp_id', 'first_name', 'last_name'], false,
    'SELECT emp_id, first_name, last_name FROM employees WHERE manager_id IS NULL;',
    'SELECT emp_id, first_name, last_name FROM employees WHERE manager_id IS NULL;',
    "Check for missing manager_id values using SQL's IS NULL predicate.",
    "In SQL three-valued logic, NULL means missing or unknown rather than a concrete value, so WHERE manager_id IS NULL must be used to find employees without a manager. Writing WHERE manager_id = NULL is a frequent mistake that always evaluates to unknown and returns zero rows.");

  addQ('Manager Name with Coalesce Default', 'Medium', 'NULL Handling & Coalesce', 'company_hr',
    "Select each employee's first_name and their manager's first_name as manager_name. If the employee has no manager, display 'None'.",
    ['first_name', 'manager_name'], false,
    "SELECT e.first_name, COALESCE(m.first_name, 'None') AS manager_name FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id;",
    "SELECT e.first_name, COALESCE(m.first_name, 'None') AS manager_name FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id;",
    "Left join employees to itself to keep staff without managers, then apply COALESCE for the fallback label.",
    "Using a LEFT JOIN from employees (e) to employees (m) on e.manager_id = m.emp_id keeps top executives whose manager_id is NULL, and COALESCE(m.first_name, 'None') substitutes 'None' whenever m.first_name is NULL. A common mistake is using an INNER JOIN, which silently drops employees with no manager before COALESCE ever runs. A CASE WHEN m.first_name IS NULL expression works as a more verbose alternative.");

  addQ('Bonus Payment Coalesce to Zero', 'Easy', 'NULL Handling & Coalesce', 'company_hr',
    'Calculate total_comp (base amount plus bonus, treating null bonus as 0) for salaries in effective_year 2023. Return emp_id and total_comp.',
    ['emp_id', 'total_comp'], false,
    'SELECT emp_id, (amount + COALESCE(bonus, 0)) AS total_comp FROM salaries WHERE effective_year = 2023;',
    'SELECT emp_id, (amount + COALESCE(bonus, 0)) AS total_comp FROM salaries WHERE effective_year = 2023;',
    "Filter salaries to effective_year 2023 and guard nullable bonus values with COALESCE() before adding to amount.",
    "In SQL arithmetic, adding NULL to any number produces NULL (for example, 95000 + NULL = NULL), so wrapping bonus in COALESCE(bonus, 0) replaces missing bonuses with 0 before adding amount. Filtering WHERE effective_year = 2023 keeps only 2023 compensation rows. An alternative is CASE WHEN bonus IS NULL THEN amount ELSE amount + bonus END, though COALESCE is shorter and cleaner.");

  addQ('Root Merchandise Categories', 'Easy', 'NULL Handling & Coalesce', 'ecommerce',
    'Find all top-level parent categories that have no parent category (null parent_id).',
    ['category_id', 'category_name'], false,
    'SELECT category_id, category_name FROM categories WHERE parent_id IS NULL;',
    'SELECT category_id, category_name FROM categories WHERE parent_id IS NULL;',
    "Filter categories where parent_id has no value using IS NULL.",
    "In an adjacency-list hierarchy table, top-level root nodes carry NULL in parent_id, so WHERE parent_id IS NULL selects only root categories while projecting category_id and category_name. Never test equality with = NULL, which silently returns an empty result set.");

  addQ('Customer Review Comments with Fallback', 'Medium', 'NULL Handling & Coalesce', 'ecommerce',
    "Return review_id, rating, and display_comment (the review comment, or 'No Comment Provided' when null).",
    ['review_id', 'rating', 'display_comment'], false,
    "SELECT review_id, rating, COALESCE(comment, 'No Comment Provided') AS display_comment FROM reviews;",
    "SELECT review_id, rating, COALESCE(comment, 'No Comment Provided') AS display_comment FROM reviews;",
    "Wrap the nullable comment column in COALESCE() with the fallback message.",
    "COALESCE(comment, 'No Comment Provided') evaluates its arguments left to right and returns the first non-null value, replacing missing review text with a clean default string. Compared to writing a full CASE WHEN comment IS NULL expression, COALESCE is more concise and standard across SQL dialects. Be aware that COALESCE only replaces SQL NULL values—empty strings '' would pass through unless also handled with NULLIF(comment, '').");

  addQ('Products with Non-Zero Stock', 'Easy', 'NULL Handling & Coalesce', 'ecommerce',
    'Find active products that have a non-null price and positive stock_quantity.',
    ['name', 'price'], false,
    'SELECT name, price FROM products WHERE price IS NOT NULL AND stock_quantity > 0;',
    'SELECT name, price FROM products WHERE price IS NOT NULL AND stock_quantity > 0;',
    "Combine a non-null check on price with a positive check on stock_quantity using AND.",
    "Combining WHERE price IS NOT NULL AND stock_quantity > 0 confirms every returned product has a valid price and at least one unit in stock. Using IS NOT NULL instead of != NULL is mandatory in SQL three-valued logic because != NULL evaluates to unknown and filters out every row.");

  addQ('Courses Without Assigned Professor', 'Easy', 'NULL Handling & Coalesce', 'university',
    'Find title and course_code for courses that have no assigned professor or whose prof_id has no match in professors.',
    ['title', 'course_code'], false,
    'SELECT title, course_code FROM courses WHERE prof_id IS NULL OR prof_id NOT IN (SELECT prof_id FROM professors);',
    'SELECT title, course_code FROM courses WHERE prof_id IS NULL OR prof_id NOT IN (SELECT prof_id FROM professors);',
    "Match courses where prof_id is either null or absent from the professors table.",
    "Combining prof_id IS NULL OR prof_id NOT IN (SELECT prof_id FROM professors) catches both unassigned courses and orphaned foreign-key references pointing to a missing professor. Notice why prof_id IS NULL must be tested separately with OR: if professors.prof_id has no NULLs, NOT IN works for non-null orphans, whereas a LEFT JOIN from courses to professors with WHERE p.prof_id IS NULL handles both cases in a single clean anti-join.");

  addQ('Student Enrollment Scores Not Null', 'Easy', 'NULL Handling & Coalesce', 'university',
    'Select enrollment_id and grade_score for enrollments that have a non-null grade_score.',
    ['enrollment_id', 'grade_score'], false,
    'SELECT enrollment_id, grade_score FROM enrollments WHERE grade_score IS NOT NULL;',
    'SELECT enrollment_id, grade_score FROM enrollments WHERE grade_score IS NOT NULL;',
    "Filter enrollments to graded records using IS NOT NULL on grade_score.",
    "Filtering WHERE grade_score IS NOT NULL excludes ungraded or in-progress enrollments so only records with a recorded grade_score appear. Remember that in SQL, IS NOT NULL is required rather than <> NULL or != NULL, both of which evaluate to unknown.");

  addQ('Transactions Without Merchant (Transfers)', 'Easy', 'NULL Handling & Coalesce', 'fintech_banking',
    'Find transactions that have no merchant associated (null merchant_id).',
    ['txn_id', 'account_id', 'amount'], false,
    'SELECT txn_id, account_id, amount FROM transactions WHERE merchant_id IS NULL;',
    'SELECT txn_id, account_id, amount FROM transactions WHERE merchant_id IS NULL;',
    "Filter transactions for missing merchant associations using IS NULL on merchant_id.",
    "Applying WHERE merchant_id IS NULL over transactions isolates transfers, wires, and peer-to-peer entries that have no linked merchant_id. Using IS NULL avoids the common = NULL bug, and projecting txn_id, account_id, and amount keeps the audit output focused.");

  addQ('Merchant Name Display with Coalesce', 'Medium', 'NULL Handling & Coalesce', 'fintech_banking',
    "List txn_id, amount, and payee (the matched merchant_name from a LEFT JOIN with merchants, defaulting to 'Direct Transfer / Wire' when null).",
    ['txn_id', 'amount', 'payee'], false,
    "SELECT t.txn_id, t.amount, COALESCE(m.merchant_name, 'Direct Transfer / Wire') AS payee FROM transactions t LEFT JOIN merchants m ON t.merchant_id = m.merchant_id;",
    "SELECT t.txn_id, t.amount, COALESCE(m.merchant_name, 'Direct Transfer / Wire') AS payee FROM transactions t LEFT JOIN merchants m ON t.merchant_id = m.merchant_id;",
    "Left join transactions to merchants so non-merchant wires stay included, then wrap merchant_name in COALESCE().",
    "A LEFT JOIN from transactions to merchants on merchant_id retains peer-to-peer and wire transfers whose merchant_id is NULL, letting COALESCE(m.merchant_name, 'Direct Transfer / Wire') supply a readable payee label. Switching to an INNER JOIN is a common error that drops all non-merchant transactions instead of labeling them. Using CASE WHEN m.merchant_name IS NULL is an equivalent alternative.");

  addQ('Unreturned Book Loans Return Date Check', 'Easy', 'NULL Handling & Coalesce', 'library_system',
    'Find loan_id and member_id for book loans that have not yet been returned (null return_date).',
    ['loan_id', 'member_id'], false,
    'SELECT loan_id, member_id FROM book_loans WHERE return_date IS NULL;',
    'SELECT loan_id, member_id FROM book_loans WHERE return_date IS NULL;',
    "Filter book_loans for missing return dates using IS NULL.",
    "Applying WHERE return_date IS NULL on book_loans returns loan_id and member_id for every checkout that has not yet been returned. In SQL, missing values must be tested with IS NULL rather than = NULL, because comparing anything with = NULL evaluates to unknown and yields zero rows.");

  addQ('Book Loan Return Status Label', 'Medium', 'NULL Handling & Coalesce', 'library_system',
    "Return loan_id, borrow_date, and return_status (the return_date, or 'Still Out' when unreturned) from book_loans.",
    ['loan_id', 'borrow_date', 'return_status'], false,
    "SELECT loan_id, borrow_date, COALESCE(return_date, 'Still Out') AS return_status FROM book_loans;",
    "SELECT loan_id, borrow_date, COALESCE(return_date, 'Still Out') AS return_status FROM book_loans;",
    "Wrap the nullable return_date column in COALESCE() with the 'Still Out' fallback string.",
    "Passing return_date and 'Still Out' to COALESCE() prints the actual return date when present and substitutes 'Still Out' whenever return_date is NULL. Because COALESCE stops at the first non-null argument, it handles unreturned checkouts without filtering any rows out of book_loans. A searched CASE WHEN return_date IS NULL check achieves the identical display output.");

  addQ('Ongoing Active Subscriptions End Date', 'Easy', 'NULL Handling & Coalesce', 'saas_analytics',
    'Find sub_id and user_id for subscriptions that have no end_date set.',
    ['sub_id', 'user_id'], false,
    'SELECT sub_id, user_id FROM subscriptions WHERE end_date IS NULL;',
    'SELECT sub_id, user_id FROM subscriptions WHERE end_date IS NULL;',
    "Filter subscriptions where end_date is null using IS NULL.",
    "Ongoing subscriptions without a scheduled cancellation or expiration store NULL in end_date, so WHERE end_date IS NULL isolates active indefinite plans cleanly. Remember never to write end_date = NULL or end_date = '', as neither matches SQL NULL.");

  addQ('Subscription Plan Expiry Display', 'Medium', 'NULL Handling & Coalesce', 'saas_analytics',
    "Return sub_id, plan_name, and renewal_date (the end_date, or 'Ongoing Auto-Renew' when null) from subscriptions.",
    ['sub_id', 'plan_name', 'renewal_date'], false,
    "SELECT sub_id, plan_name, COALESCE(end_date, 'Ongoing Auto-Renew') AS renewal_date FROM subscriptions;",
    "SELECT sub_id, plan_name, COALESCE(end_date, 'Ongoing Auto-Renew') AS renewal_date FROM subscriptions;",
    "Use COALESCE() on end_date to substitute the ongoing auto-renew text when end_date is null.",
    "COALESCE(end_date, 'Ongoing Auto-Renew') converts NULL end_date entries into human-readable renewal status text while leaving concrete expiration dates intact. Using COALESCE avoids filtering out active auto-renewing subscriptions with WHERE end_date IS NOT NULL. Watch the exact fallback wording and alias it as renewal_date.");

  addQ('Undelivered In-Transit Shipments', 'Easy', 'NULL Handling & Coalesce', 'logistics_supply',
    'Find shipment_id and destination_city for shipments that have not been delivered yet (null delivery_date).',
    ['shipment_id', 'destination_city'], false,
    'SELECT shipment_id, destination_city FROM shipments WHERE delivery_date IS NULL;',
    'SELECT shipment_id, destination_city FROM shipments WHERE delivery_date IS NULL;',
    "Check delivery_date with IS NULL in the WHERE clause over shipments.",
    "Filtering WHERE delivery_date IS NULL extracts shipments still in transit or delayed before delivery while projecting shipment_id and destination_city. Checking delivery_date IS NULL avoids relying on status strings alone if status updates lag, and avoids the = NULL trap.");

  addQ('Shipment Delivery Status Coalesce', 'Medium', 'NULL Handling & Coalesce', 'logistics_supply',
    "List shipment_id, carrier, and delivery_status (the delivery_date, or 'Pending Delivery' when null) from shipments.",
    ['shipment_id', 'carrier', 'delivery_status'], false,
    "SELECT shipment_id, carrier, COALESCE(delivery_date, 'Pending Delivery') AS delivery_status FROM shipments;",
    "SELECT shipment_id, carrier, COALESCE(delivery_date, 'Pending Delivery') AS delivery_status FROM shipments;",
    "Apply COALESCE() to delivery_date so undelivered shipments display 'Pending Delivery'.",
    "Using COALESCE(delivery_date, 'Pending Delivery') replaces NULL timestamps on in-transit or delayed shipments with clear status copy while keeping delivered dates unchanged. Putting the fallback literal before the column in COALESCE is a common mistake that would overwrite every row with 'Pending Delivery' since string literals are never NULL. A CASE WHEN delivery_date IS NULL check is a valid alternative.");

  // ==========================================
  // TOPIC 12: String Functions (16)
  // ==========================================
  addQ('Full Employee Name Concatenation', 'Easy', 'String Functions', 'company_hr',
    'Return emp_id and employee_full_name by combining first_name and last_name with a single space.',
    ['emp_id', 'employee_full_name'], false,
    "SELECT emp_id, first_name || ' ' || last_name AS employee_full_name FROM employees;",
    "SELECT emp_id, first_name || ' ' || last_name AS employee_full_name FROM employees;",
    "Use SQLite's || operator to join first_name, a single space string, and last_name.",
    "SQLite's || string concatenation operator combines first_name || ' ' || last_name into employee_full_name with an explicit space literal between names. Avoid calling CONCAT() or using + for text concatenation in SQLite, because + performs numeric addition and coerces non-numeric strings to 0.");

  addQ('Uppercase Department Names', 'Easy', 'String Functions', 'company_hr',
    'Return dept_id and each department name converted to all uppercase letters as upper_name.',
    ['dept_id', 'upper_name'], false,
    'SELECT dept_id, UPPER(dept_name) AS upper_name FROM departments;',
    'SELECT dept_id, UPPER(dept_name) AS upper_name FROM departments;',
    "Apply SQLite's uppercase string function to dept_name.",
    "Calling UPPER(dept_name) transforms every department name to uppercase ASCII letters while keeping dept_id unchanged. Using UPPER() or LOWER() is also helpful when normalizing inconsistent casing before grouping or joining, though here it formats the projected upper_name column directly.");

  addQ('Customer Email Domain Extraction', 'Medium', 'String Functions', 'ecommerce',
    'Return customer_id and email_domain (everything after the @ sign in email) for all customers.',
    ['customer_id', 'email_domain'], false,
    "SELECT customer_id, SUBSTR(email, INSTR(email, '@') + 1) AS email_domain FROM customers;",
    "SELECT customer_id, SUBSTR(email, INSTR(email, '@') + 1) AS email_domain FROM customers;",
    "Locate the @ character position with INSTR() and extract everything after it using SUBSTR().",
    "INSTR(email, '@') returns the 1-based character index of the '@' separator, and SUBSTR(email, INSTR(email, '@') + 1) slices from one character past '@' to the end of the string to extract the domain. Adding + 1 is critical so the '@' symbol itself is excluded from email_domain. Note that SQLite uses SUBSTR() and INSTR() (1-indexed), whereas functions like SPLIT_PART or CHARINDEX are not available in SQLite.");

  addQ('Customer Name Length Check', 'Easy', 'String Functions', 'ecommerce',
    'Find customer first names and the character length of each first name as name_length.',
    ['first_name', 'name_length'], false,
    'SELECT first_name, LENGTH(first_name) AS name_length FROM customers;',
    'SELECT first_name, LENGTH(first_name) AS name_length FROM customers;',
    "Apply LENGTH() to first_name and alias the result as name_length.",
    "LENGTH(first_name) returns the number of characters in each customer's first_name alongside the name itself. Note that LENGTH() includes any whitespace characters inside the string, and in SQLite works specifically for character counts whereas LEN() is SQL Server syntax.");

  addQ('Product Name Prefix Extraction', 'Easy', 'String Functions', 'ecommerce',
    'Return product_id and name_prefix containing the first 4 characters of each product name.',
    ['product_id', 'name_prefix'], false,
    'SELECT product_id, SUBSTR(name, 1, 4) AS name_prefix FROM products;',
    'SELECT product_id, SUBSTR(name, 1, 4) AS name_prefix FROM products;',
    "Extract the first 4 characters of each product name using SQLite's SUBSTR() function.",
    "SUBSTR(name, 1, 4) slices four characters beginning at 1-based position 1 of each product name to create name_prefix. Remember that SQL SUBSTR() starts at index 1 rather than 0—starting at 0 in SQLite shifts the window and returns one fewer character.");

  addQ('Lowercase Product Names', 'Easy', 'String Functions', 'ecommerce',
    'Return product_id and lower_name (each product name converted to all lowercase).',
    ['product_id', 'lower_name'], false,
    'SELECT product_id, LOWER(name) AS lower_name FROM products;',
    'SELECT product_id, LOWER(name) AS lower_name FROM products;',
    "Convert product name text to lowercase using LOWER().",
    "Applying LOWER(name) converts every character in name to lowercase and aliases the column as lower_name alongside product_id. Standardizing text case with LOWER() is common when generating URL slugs or case-insensitive deduplication keys.");

  addQ('Course Code Two-Letter Prefix', 'Medium', 'String Functions', 'university',
    'Return course_code and short_prefix, containing the first 2 characters of each course_code.',
    ['course_code', 'short_prefix'], false,
    'SELECT course_code, SUBSTR(course_code, 1, 2) AS short_prefix FROM courses;',
    'SELECT course_code, SUBSTR(course_code, 1, 2) AS short_prefix FROM courses;',
    "Slice the first two characters of course_code using SQLite's substring function.",
    "SUBSTR(course_code, 1, 2) extracts two characters starting from 1-based index 1 of course_code to isolate the department prefix. Remembering that SQL SUBSTR() uses 1-based indexing (unlike 0-indexed slicing in JavaScript or Python) prevents dropping the first character or returning only one letter. Functions like LEFT() from other SQL dialects do not exist in SQLite.");

  addQ('Professor Title Prefix Removal', 'Medium', 'String Functions', 'university',
    "Return each professor's name alongside clean_name with the leading 'Dr. ' title removed.",
    ['name', 'clean_name'], false,
    "SELECT name, REPLACE(name, 'Dr. ', '') AS clean_name FROM professors;",
    "SELECT name, REPLACE(name, 'Dr. ', '') AS clean_name FROM professors;",
    "Strip the literal prefix 'Dr. ' from name using SQLite's string replacement function.",
    "REPLACE(name, 'Dr. ', '') scans each professor's name and substitutes an empty string wherever 'Dr. ' appears, leaving the remaining name untouched. Including the trailing space in 'Dr. ' ensures clean output without leading whitespace. Note that REPLACE() matches case-sensitively and replaces every occurrence in the string, whereas SUBSTR() with a CASE check would be an alternative if you only wanted to strip prefixes at the start.");

  addQ('Formatted Account ID Prefix', 'Medium', 'String Functions', 'fintech_banking',
    "Return account_id and formatted_acc_id formatted with the prefix 'ACC-' followed by account_id.",
    ['account_id', 'formatted_acc_id'], false,
    "SELECT account_id, ('ACC-' || account_id) AS formatted_acc_id FROM accounts;",
    "SELECT account_id, ('ACC-' || account_id) AS formatted_acc_id FROM accounts;",
    "Use SQLite's || string concatenation operator to prepend 'ACC-' before account_id.",
    "Using the ANSI/SQLite || concatenation operator combines the literal 'ACC-' with account_id, automatically casting the integer ID into text for formatted_acc_id. Avoid using + for string concatenation as in SQL Server, because in SQLite 'ACC-' + account_id triggers numeric addition and turns the text into 0 before adding account_id.");

  addQ('Merchant Name Truncation', 'Easy', 'String Functions', 'fintech_banking',
    'Select merchant_name and the first 10 characters as short_name.',
    ['merchant_name', 'short_name'], false,
    'SELECT merchant_name, SUBSTR(merchant_name, 1, 10) AS short_name FROM merchants;',
    'SELECT merchant_name, SUBSTR(merchant_name, 1, 10) AS short_name FROM merchants;',
    "Use SUBSTR() starting at position 1 with a length of 10 on merchant_name.",
    "SUBSTR(merchant_name, 1, 10) caps merchant names at ten characters from index 1 for compact display labels aliased short_name. Notice that if a merchant name is shorter than 10 characters, SUBSTR() safely returns the entire string without padding or throwing an out-of-bounds error.");

  addQ('Movie Title Word Search with LIKE', 'Easy', 'String Functions', 'cinema_streaming',
    "Find movie titles that contain the word 'The' anywhere in the title.",
    ['title'], false,
    "SELECT title FROM movies WHERE title LIKE '%The%';",
    "SELECT title FROM movies WHERE title LIKE '%The%';",
    "Match substrings containing 'The' using LIKE with % wildcards on both sides.",
    "Filtering WHERE title LIKE '%The%' finds movie titles where 'The' appears anywhere—beginning, middle, or end—because % matches zero or more characters. Note that SQLite's LIKE is case-insensitive for ASCII letters by default, so it can also match 'the' inside words; adding a space or checking GLOB '*The*' is an alternative when strict case matching is needed.");

  addQ('Actor Initials Combination', 'Medium', 'String Functions', 'cinema_streaming',
    'Display actor_name and their first character as initial.',
    ['actor_name', 'initial'], false,
    'SELECT actor_name, SUBSTR(actor_name, 1, 1) AS initial FROM actors;',
    'SELECT actor_name, SUBSTR(actor_name, 1, 1) AS initial FROM actors;',
    "Extract the single leading character from actor_name using SUBSTR().",
    "SUBSTR(actor_name, 1, 1) takes one character starting at position 1 to produce each actor's first initial. Using 0 as the start index or omitting the length parameter (which returns the rest of the string) are common mistakes with SUBSTR(). This pattern is useful for alphabetical indexing and avatar badges.");

  addQ('Book Title Length Ordering', 'Medium', 'String Functions', 'library_system',
    'List book titles and their character length as title_len, ordered by title_len descending.',
    ['title', 'title_len'], true,
    'SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC;',
    'SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC;',
    "Compute character count per title with LENGTH() and sort descending by that length.",
    "LENGTH(title) computes the character count of every book title so ORDER BY title_len DESC sorts longest titles first. SQLite allows referencing a SELECT alias directly inside ORDER BY, though repeating LENGTH(title) in ORDER BY works identically and is required in some other SQL dialects. Keep in mind that LENGTH() counts leading, trailing, and interior spaces as characters.");

  addQ('Member Email Domain Grouping', 'Medium', 'String Functions', 'library_system',
    "Extract each member's email domain (everything after the '@' sign) as domain and count how many members belong to each domain as member_count.",
    ['domain', 'member_count'], false,
    "SELECT SUBSTR(email, INSTR(email, '@') + 1) AS domain, COUNT(*) AS member_count FROM members GROUP BY domain;",
    "SELECT SUBSTR(email, INSTR(email, '@') + 1) AS domain, COUNT(*) AS member_count FROM members GROUP BY domain;",
    "Extract each email's domain via INSTR() and SUBSTR(), then group by that derived domain to count members.",
    "Combining INSTR(email, '@') + 1 inside SUBSTR(email, ...) slices the substring following '@', and GROUP BY domain counts how many members share each email provider. Note that SQLite permits grouping by a SELECT column alias, whereas in stricter dialects like PostgreSQL you would repeat the SUBSTR expression or wrap it in a CTE. Missing the + 1 offset leaves '@' attached to every domain.");

  addQ('Sanitize User Email Spacing', 'Easy', 'String Functions', 'saas_analytics',
    'Return user_id and clean_email with any leading and trailing whitespace removed from email.',
    ['user_id', 'clean_email'], false,
    'SELECT user_id, TRIM(email) AS clean_email FROM users;',
    'SELECT user_id, TRIM(email) AS clean_email FROM users;',
    "Strip surrounding spaces from email using SQLite's TRIM() function.",
    "TRIM(email) removes leading and trailing spaces from each email address without altering characters inside the string, returning clean_email alongside user_id. If you ever need to strip spaces from only one side, LTRIM() and RTRIM() are available as directional alternatives in SQLite.");

  addQ('Warehouse Code Generation', 'Medium', 'String Functions', 'logistics_supply',
    "Return warehouse name and route_code, formed by taking the first 3 letters of city in uppercase, a hyphen '-', and warehouse_id.",
    ['name', 'route_code'], false,
    "SELECT name, (UPPER(SUBSTR(city, 1, 3)) || '-' || warehouse_id) AS route_code FROM warehouses;",
    "SELECT name, (UPPER(SUBSTR(city, 1, 3)) || '-' || warehouse_id) AS route_code FROM warehouses;",
    "Take the first three characters of city, convert them to uppercase, and concatenate '-' and warehouse_id.",
    "Composing UPPER(SUBSTR(city, 1, 3)) || '-' || warehouse_id slices the three-letter city prefix, converts it to uppercase, and joins it with a hyphen and numeric warehouse_id into route_code. Using the || concatenation operator handles string-to-integer coercion cleanly without an explicit CAST. Watch out for omitting UPPER() or using a 0 start offset in SUBSTR(), which shifts the slice to two characters.");

  // ==========================================
  // TOPIC 13: Date & Time Functions (16)
  // ==========================================
  addQ('Employee Hire Year Extraction', 'Easy', 'Date & Time Functions', 'company_hr',
    'Return emp_id and hire_year (the 4-digit year string extracted from hire_date).',
    ['emp_id', 'hire_year'], false,
    "SELECT emp_id, strftime('%Y', hire_date) AS hire_year FROM employees;",
    "SELECT emp_id, strftime('%Y', hire_date) AS hire_year FROM employees;",
    "Extract the 4-digit year string from hire_date using SQLite's strftime() function.",
    "SQLite's strftime('%Y', hire_date) parses the ISO date string and returns the four-digit year as text (for example, '2021') aliased hire_year. Unlike PostgreSQL's EXTRACT() or MySQL's YEAR(), strftime() is SQLite's built-in date-formatting function and outputs text rather than an integer.");

  addQ('Employees Hired in 2021', 'Easy', 'Date & Time Functions', 'company_hr',
    'Find first_name, last_name, and hire_date for employees hired in the year 2021.',
    ['first_name', 'last_name', 'hire_date'], false,
    "SELECT first_name, last_name, hire_date FROM employees WHERE strftime('%Y', hire_date) = '2021';",
    "SELECT first_name, last_name, hire_date FROM employees WHERE strftime('%Y', hire_date) = '2021';",
    "Extract the year from hire_date with strftime() and compare against the string '2021'.",
    "Filtering WHERE strftime('%Y', hire_date) = '2021' isolates employees hired in 2021 while projecting first_name, last_name, and hire_date. Because strftime('%Y', ...) returns a four-character string, compare it to '2021' in quotes—or alternatively use an index-friendly range filter like hire_date >= '2021-01-01' AND hire_date < '2022-01-01'.");

  addQ('Orders by Calendar Month', 'Medium', 'Date & Time Functions', 'ecommerce',
    "Extract the two-digit calendar month (e.g. '01'..'12') from order_date as order_month, and count orders per month as num_orders.",
    ['order_month', 'num_orders'], false,
    "SELECT strftime('%m', order_date) AS order_month, COUNT(*) AS num_orders FROM orders GROUP BY order_month;",
    "SELECT strftime('%m', order_date) AS order_month, COUNT(*) AS num_orders FROM orders GROUP BY order_month;",
    "Extract the two-digit month from order_date with strftime() and group by the extracted month.",
    "SQLite's strftime('%m', order_date) extracts the zero-padded two-digit month string ('01' through '12'), enabling GROUP BY order_month with COUNT(*) to aggregate seasonal order volume. Note that grouping solely by '%m' merges the same calendar month across different years, whereas '%Y-%m' keeps years distinct. Using non-SQLite functions like MONTH() or EXTRACT() fails in SQLite.");

  addQ('Customer Signup Year', 'Easy', 'Date & Time Functions', 'ecommerce',
    'Return customer first_name and signup_year (the 4-digit year string extracted from created_at).',
    ['first_name', 'signup_year'], false,
    "SELECT first_name, strftime('%Y', created_at) AS signup_year FROM customers;",
    "SELECT first_name, strftime('%Y', created_at) AS signup_year FROM customers;",
    "Use strftime() with the four-digit year specifier on created_at.",
    "Applying strftime('%Y', created_at) extracts the four-digit year string from each customer's created_at date as signup_year. Notice that YEAR(created_at) does not exist in SQLite; strftime('%Y', created_at) or SUBSTR(created_at, 1, 4) on ISO dates are the standard SQLite approaches.");

  addQ('Recent Orders in First Half of Year', 'Medium', 'Date & Time Functions', 'ecommerce',
    "Find order_id, order_date, and total_amount for orders placed on or before '2023-05-31'.",
    ['order_id', 'order_date', 'total_amount'], false,
    "SELECT order_id, order_date, total_amount FROM orders WHERE order_date <= '2023-05-31';",
    "SELECT order_id, order_date, total_amount FROM orders WHERE order_date <= '2023-05-31';",
    "Compare order_date directly against the ISO date cutoff '2023-05-31' using <=.",
    "Because order_date is stored in ISO 8601 format (YYYY-MM-DD), standard lexicographical comparison with <= '2023-05-31' accurately filters all orders on or before May 31, 2023. Be careful when comparing date-time strings that include time components against bare YYYY-MM-DD bounds, since '2023-05-31 10:00:00' sorts after '2023-05-31'—using date(order_date) <= '2023-05-31' is a safer alternative when timestamps are present.");

  addQ('Student Enrollment Year Tally', 'Easy', 'Date & Time Functions', 'university',
    'Count the number of students who matriculated in each enrollment_year.',
    ['enrollment_year', 'student_count'], false,
    'SELECT enrollment_year, COUNT(*) AS student_count FROM students GROUP BY enrollment_year;',
    'SELECT enrollment_year, COUNT(*) AS student_count FROM students GROUP BY enrollment_year;',
    "Group the students table by enrollment_year and count rows per year.",
    "Using GROUP BY enrollment_year alongside COUNT(*) aggregates total incoming students for each admission year into student_count. Grouping on the integer enrollment_year avoids needing date functions here; a common mistake is omitting GROUP BY or adding first_name to SELECT.");

  addQ('Transactions by Hour of Day', 'Medium', 'Date & Time Functions', 'fintech_banking',
    "Extract the two-digit hour ('00'..'23') from txn_date as txn_hour, and count transactions per hour as txn_count.",
    ['txn_hour', 'txn_count'], false,
    "SELECT strftime('%H', txn_date) AS txn_hour, COUNT(*) AS txn_count FROM transactions GROUP BY txn_hour;",
    "SELECT strftime('%H', txn_date) AS txn_hour, COUNT(*) AS txn_count FROM transactions GROUP BY txn_hour;",
    "Extract the two-digit hour from txn_date with strftime() and group by txn_hour.",
    "Using strftime('%H', txn_date) parses the 24-hour clock hour ('00' to '23') from each transaction timestamp, and GROUP BY txn_hour counts transaction traffic per hour. Grouping by the extracted hour string lets you profile peak banking hours without needing date-part tables. Remember '%H' is case-sensitive in strftime() (for example, '%M' extracts minutes rather than months).");

  addQ('August 2023 Transactions Total', 'Medium', 'Date & Time Functions', 'fintech_banking',
    'Calculate the total dollar sum of transactions in August 2023 as august_total.',
    ['august_total'], false,
    "SELECT SUM(amount) AS august_total FROM transactions WHERE strftime('%Y-%m', txn_date) = '2023-08';",
    "SELECT SUM(amount) AS august_total FROM transactions WHERE strftime('%Y-%m', txn_date) = '2023-08';",
    "Filter transactions to August 2023 using strftime('%Y-%m', ...) before summing amount.",
    "Formatting txn_date with strftime('%Y-%m', txn_date) = '2023-08' isolates every transaction in August 2023 regardless of day or timestamp precision, allowing SUM(amount) to compute august_total. An index-friendly alternative is a half-open range check: txn_date >= '2023-08-01' AND txn_date < '2023-09-01'. Using BETWEEN '2023-08-01' AND '2023-08-31' without time bounds is risky when timestamps include hours and minutes on August 31.");

  addQ('Movies Released in 21st Century', 'Easy', 'Date & Time Functions', 'cinema_streaming',
    'Find title and release_year for all movies released in the year 2000 or later.',
    ['title', 'release_year'], false,
    'SELECT title, release_year FROM movies WHERE release_year >= 2000;',
    'SELECT title, release_year FROM movies WHERE release_year >= 2000;',
    "Filter movies where release_year is greater than or equal to 2000.",
    "Applying WHERE release_year >= 2000 selects all films released in 2000 or later while projecting title and release_year. Using strictly > 2000 is a common off-by-one mistake that drops films released in the year 2000 itself.");

  addQ('Ratings Submitted in Early 2023', 'Medium', 'Date & Time Functions', 'cinema_streaming',
    "Find movie_id and score for ratings submitted between '2023-01-01' and '2023-03-31'.",
    ['movie_id', 'score'], false,
    "SELECT movie_id, score FROM ratings WHERE rated_date BETWEEN '2023-01-01' AND '2023-03-31';",
    "SELECT movie_id, score FROM ratings WHERE rated_date BETWEEN '2023-01-01' AND '2023-03-31';",
    "Filter ratings where rated_date falls within the inclusive Q1 2023 range using BETWEEN.",
    "The BETWEEN '2023-01-01' AND '2023-03-31' predicate inclusively matches ISO date strings across the first quarter of 2023. Because rated_date stores YYYY-MM-DD dates without time suffixes, BETWEEN includes both boundary days accurately. If time-of-day components were ever present on the upper bound date, rewriting as rated_date >= '2023-01-01' AND rated_date < '2023-04-01' would prevent dropping late-day entries on March 31.");

  addQ('Book Loan Duration in Days', 'Medium', 'Date & Time Functions', 'library_system',
    'Calculate the integer number of days kept between borrow_date and return_date for all returned loans as loan_days. Return loan_id and loan_days.',
    ['loan_id', 'loan_days'], false,
    'SELECT loan_id, CAST(julianday(return_date) - julianday(borrow_date) AS INTEGER) AS loan_days FROM book_loans WHERE return_date IS NOT NULL;',
    'SELECT loan_id, CAST(julianday(return_date) - julianday(borrow_date) AS INTEGER) AS loan_days FROM book_loans WHERE return_date IS NOT NULL;',
    "Filter to returned loans, subtract julianday(borrow_date) from julianday(return_date), and cast the difference to integer.",
    "Filtering WHERE return_date IS NOT NULL restricts the calculation to completed loans, and subtracting julianday(borrow_date) from julianday(return_date) computes continuous elapsed days before CAST(... AS INTEGER) outputs loan_days. Subtracting ISO date strings directly in SQLite triggers numeric coercion on the leading four-digit year and loses months and days completely. Notice the subtraction order (return minus borrow) so durations are non-negative.");

  addQ('Members Who Joined in 2021', 'Easy', 'Date & Time Functions', 'library_system',
    'Find member names who joined during the calendar year 2021.',
    ['name'], false,
    "SELECT name FROM members WHERE strftime('%Y', join_date) = '2021';",
    "SELECT name FROM members WHERE strftime('%Y', join_date) = '2021';",
    "Match the extracted 4-digit year from join_date against '2021' using strftime().",
    "Filtering WHERE strftime('%Y', join_date) = '2021' selects names of members who joined in 2021 without needing separate start and end dates. Alternatively, join_date BETWEEN '2021-01-01' AND '2021-12-31' works on pure date strings and allows SQLite to use an index on join_date.");

  addQ('Signups by Calendar Month', 'Medium', 'Date & Time Functions', 'saas_analytics',
    "Group users by signup year-month ('YYYY-MM') as signup_month and count new users per month as new_users.",
    ['signup_month', 'new_users'], false,
    "SELECT strftime('%Y-%m', signup_date) AS signup_month, COUNT(*) AS new_users FROM users GROUP BY signup_month;",
    "SELECT strftime('%Y-%m', signup_date) AS signup_month, COUNT(*) AS new_users FROM users GROUP BY signup_month;",
    "Format signup_date to 'YYYY-MM' with strftime() and group by that month string.",
    "Applying strftime('%Y-%m', signup_date) truncates user signup dates to calendar year-month buckets so GROUP BY signup_month and COUNT(*) measure monthly acquisition trends. Keeping both year and month avoids collapsing January 2022 and January 2023 into the same group. An equivalent SQLite shortcut is SUBSTR(signup_date, 1, 7) when dates are guaranteed ISO 8601 strings.");

  addQ('Telemetry Events on May 1st 2023', 'Medium', 'Date & Time Functions', 'saas_analytics',
    "Find event_id and event_name for events that occurred on date '2023-05-01'.",
    ['event_id', 'event_name'], false,
    "SELECT event_id, event_name FROM events WHERE date(event_timestamp) = '2023-05-01';",
    "SELECT event_id, event_name FROM events WHERE date(event_timestamp) = '2023-05-01';",
    "Extract the calendar date portion of event_timestamp with SQLite's date() function and match '2023-05-01'.",
    "Wrapping event_timestamp in SQLite's date() function strips hours, minutes, and seconds so date(event_timestamp) = '2023-05-01' matches all telemetry events logged throughout May 1, 2023. Writing event_timestamp = '2023-05-01' directly is a common mistake that returns zero rows whenever timestamps contain a time component. A half-open range (>= '2023-05-01' AND < '2023-05-02') achieves the same result while preserving index usage.");

  addQ('Shipment Delivery Transit Days', 'Medium', 'Date & Time Functions', 'logistics_supply',
    'Calculate the integer transit duration in days between ship_date and delivery_date for delivered shipments as transit_days. Return shipment_id and transit_days.',
    ['shipment_id', 'transit_days'], false,
    'SELECT shipment_id, CAST(julianday(delivery_date) - julianday(ship_date) AS INTEGER) AS transit_days FROM shipments WHERE delivery_date IS NOT NULL;',
    'SELECT shipment_id, CAST(julianday(delivery_date) - julianday(ship_date) AS INTEGER) AS transit_days FROM shipments WHERE delivery_date IS NOT NULL;',
    "Filter out shipments lacking a delivery_date, take the elapsed day difference with julianday(), and convert the result to an integer.",
    "Filtering WHERE delivery_date IS NOT NULL excludes unshipped or in-transit orders so CAST(julianday(delivery_date) - julianday(ship_date) AS INTEGER) measures exact transit days per shipment. Using julianday() accurately handles month boundaries and leap years, unlike naive integer subtraction on date strings. Remember to return NULL-safe results by excluding null delivery_date rows.");

  addQ('Shipments Dispatched in Early August', 'Easy', 'Date & Time Functions', 'logistics_supply',
    "Find shipments dispatched on or before '2023-08-05'.",
    ['shipment_id', 'carrier', 'ship_date'], false,
    "SELECT shipment_id, carrier, ship_date FROM shipments WHERE ship_date <= '2023-08-05';",
    "SELECT shipment_id, carrier, ship_date FROM shipments WHERE ship_date <= '2023-08-05';",
    "Compare ship_date directly against '2023-08-05' using the <= operator.",
    "Because ship_date uses ISO 8601 format (YYYY-MM-DD), WHERE ship_date <= '2023-08-05' accurately filters shipments dispatched on or before August 5, 2023. Always quote the date literal in single quotes—writing unquoted 2023-08-05 causes SQLite to evaluate subtraction (2023 - 8 - 5 = 2010) instead of a date comparison.");

  // ==========================================
  // TOPIC 14: Set Operations (UNION/EXCEPT) (16)
  // ==========================================
  addQ('All Unique Office and Department Cities', 'Medium', 'Set Operations (UNION/EXCEPT)', 'company_hr',
    "Find all unique office cities across departments combined with 'Chicago' using UNION, returned as city_name.",
    ['city_name'], false,
    'SELECT location AS city_name FROM departments UNION SELECT \'Chicago\' AS city_name;',
    'SELECT location AS city_name FROM departments UNION SELECT \'Chicago\' AS city_name;',
    "Combine department locations and the literal 'Chicago' row using the deduplicating set UNION operator.",
    "The UNION set operator merges the location column from departments with a literal row 'Chicago' and automatically eliminates duplicates if Chicago is already a department location. Both SELECT branches must project the same number of columns with compatible types, and the column alias (city_name) from the first query sets the output header. Using UNION ALL instead would emit 'Chicago' twice if a department is already based there.");

  addQ('Employees and Project Contributors (UNION ALL)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'company_hr',
    "Combine all employees (with affiliation 'Employee') and employees assigned to at least one project (with affiliation 'Project Contributor') using UNION ALL so both labels are kept. Return emp_id, first_name, and affiliation.",
    ['emp_id', 'first_name', 'affiliation'], false,
    "SELECT emp_id, first_name, 'Employee' AS affiliation FROM employees UNION ALL SELECT emp_id, first_name, 'Project Contributor' FROM employees WHERE emp_id IN (SELECT emp_id FROM employee_projects);",
    "SELECT emp_id, first_name, 'Employee' AS affiliation FROM employees UNION ALL SELECT emp_id, first_name, 'Project Contributor' FROM employees WHERE emp_id IN (SELECT emp_id FROM employee_projects);",
    "Use UNION ALL to stack all employees labeled 'Employee' with project-assigned employees labeled 'Project Contributor'.",
    "UNION ALL concatenates the results of both SELECT queries without running a deduplication pass, keeping an employee twice if they hold both 'Employee' and 'Project Contributor' affiliations. Although the two literal affiliation strings already differ per row here, UNION ALL avoids an unnecessary sort/distinct step compared to UNION. Remember to match the three column positions and types across both branches.");

  addQ('Departments with Budget Greater than 800k or Engineering', 'Medium', 'Set Operations (UNION/EXCEPT)', 'company_hr',
    "Combine department IDs with budget > 800000 and the department ID where dept_name is 'Engineering' using UNION.",
    ['dept_id'], false,
    "SELECT dept_id FROM departments WHERE budget > 800000 UNION SELECT dept_id FROM departments WHERE dept_name = 'Engineering';",
    "SELECT dept_id FROM departments WHERE budget > 800000 UNION SELECT dept_id FROM departments WHERE dept_name = 'Engineering';",
    "Combine the two filtered department SELECT queries with UNION to deduplicate overlapping IDs.",
    "Using UNION merges department IDs matching budget > 800000 with the Engineering department ID and automatically deduplicates if Engineering also has a budget above 800,000. A single SELECT with OR (WHERE budget > 800000 OR dept_name = 'Engineering') produces the same distinct set in one scan, whereas UNION demonstrates combining separate rule-based queries cleanly. Switching to UNION ALL would duplicate Engineering if it satisfies both predicates.");

  addQ('Customer Cities and Product Categories Set', 'Medium', 'Set Operations (UNION/EXCEPT)', 'ecommerce',
    'Combine customer cities with product category names into a single unified list using UNION.',
    ['label'], false,
    'SELECT city AS label FROM customers UNION SELECT category_name AS label FROM categories;',
    'SELECT city AS label FROM customers UNION SELECT category_name AS label FROM categories;',
    "Stack customer cities and category names into one unified column with UNION.",
    "UNION vertically combines customer cities and product category names into one column (aliased label from the first SELECT) and removes any duplicate strings across the two tables. Column aliases only need to be named in the first SELECT of a UNION chain, though matching aliases in both branches helps readability. Using UNION ALL would keep cross-table string duplicates if a city matched a category name.");

  addQ('Customers with Orders vs Reviews Union', 'Medium', 'Set Operations (UNION/EXCEPT)', 'ecommerce',
    'Find all customer_ids who have either placed an order or left a review using UNION.',
    ['customer_id'], false,
    'SELECT customer_id FROM orders UNION SELECT customer_id FROM reviews;',
    'SELECT customer_id FROM orders UNION SELECT customer_id FROM reviews;',
    "Combine customer_id lists from orders and reviews using the set UNION operator.",
    "Using UNION between SELECT customer_id FROM orders and SELECT customer_id FROM reviews produces a single deduplicated list of every customer who either placed an order or submitted a review. Because UNION removes duplicates automatically, customers who both ordered and reviewed appear only once. Using UNION ALL instead would repeat customers who engaged on both sides, whereas a FULL OUTER JOIN is unnecessarily complex for a single ID list.");

  addQ('Customers Who Ordered but Never Reviewed (EXCEPT)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'ecommerce',
    'Find customer IDs who have placed an order but have never written a review using EXCEPT.',
    ['customer_id'], false,
    'SELECT customer_id FROM orders EXCEPT SELECT customer_id FROM reviews;',
    'SELECT customer_id FROM orders EXCEPT SELECT customer_id FROM reviews;',
    "Use the set-difference operator EXCEPT to subtract reviewing customer IDs from ordering customer IDs.",
    "The EXCEPT set operator returns distinct customer_id values from orders that do not appear anywhere in the reviews query, expressing set difference (A minus B) declaratively. Unlike NOT IN (SELECT customer_id FROM reviews), EXCEPT handles NULLs safely and deduplicates matching IDs automatically. A LEFT JOIN anti-join or NOT EXISTS subquery achieves the same result when extra customer columns like name or email are also needed.");

  addQ('Customers Who Both Ordered and Reviewed (INTERSECT)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'ecommerce',
    'Find customer IDs who have both placed an order AND written a review using INTERSECT.',
    ['customer_id'], false,
    'SELECT customer_id FROM orders INTERSECT SELECT customer_id FROM reviews;',
    'SELECT customer_id FROM orders INTERSECT SELECT customer_id FROM reviews;',
    "Use the set-intersection operator INTERSECT between customer_id selections from orders and reviews.",
    "INTERSECT returns only distinct customer_id values present in both the orders and reviews result sets, concisely finding customers who both bought and left feedback. INTERSECT automatically deduplicates even if a customer placed multiple orders and wrote multiple reviews. An INNER JOIN with DISTINCT or an IN/EXISTS filter achieves the same intersection when additional customer columns are needed.");

  addQ('Math and CS Students Union', 'Medium', 'Set Operations (UNION/EXCEPT)', 'university',
    "Return student_id and first_name for students majoring in either 'Computer Science' or 'Mathematics' by combining two queries with UNION.",
    ['student_id', 'first_name'], false,
    "SELECT student_id, first_name FROM students WHERE major = 'Computer Science' UNION SELECT student_id, first_name FROM students WHERE major = 'Mathematics';",
    "SELECT student_id, first_name FROM students WHERE major = 'Computer Science' UNION SELECT student_id, first_name FROM students WHERE major = 'Mathematics';",
    "Combine two filtered SELECT queries on students for Computer Science and Mathematics using UNION.",
    "Joining two separate SELECT queries—one filtered to 'Computer Science' and one to 'Mathematics'—with UNION merges both STEM cohorts into one result set while guaranteeing uniqueness. Both SELECT statements must match in column count and order (student_id, first_name). In a single-table query like this, WHERE major IN ('Computer Science', 'Mathematics') is a shorter equivalent alternative.");

  addQ('Courses with CS or Math Department (UNION)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'university',
    'Return course_id and title for courses in department 1 or department 2 by combining two queries with UNION.',
    ['course_id', 'title'], false,
    'SELECT course_id, title FROM courses WHERE dept_id = 1 UNION SELECT course_id, title FROM courses WHERE dept_id = 2;',
    'SELECT course_id, title FROM courses WHERE dept_id = 1 UNION SELECT course_id, title FROM courses WHERE dept_id = 2;',
    "Combine courses for department 1 and courses for department 2 using UNION.",
    "Combining SELECT course_id, title FROM courses WHERE dept_id = 1 and the matching dept_id = 2 query with UNION merges both departments' course lists cleanly without duplicates. UNION enforces identical column counts across branches and applies the first branch's column names to the output. For single-table filters like this, WHERE dept_id IN (1, 2) provides a concise one-pass alternative.");

  addQ('Accounts with Both Checking and Savings (INTERSECT)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'fintech_banking',
    "Find customer names who hold both a 'Checking' and a 'Savings' account using INTERSECT.",
    ['customer_name'], false,
    "SELECT customer_name FROM accounts WHERE account_type = 'Checking' INTERSECT SELECT customer_name FROM accounts WHERE account_type = 'Savings';",
    "SELECT customer_name FROM accounts WHERE account_type = 'Checking' INTERSECT SELECT customer_name FROM accounts WHERE account_type = 'Savings';",
    "Use the set-intersection operator INTERSECT between Checking and Savings customer_name queries.",
    "INTERSECT compares two separate SELECT queries on accounts—one filtered to Checking and one to Savings—returning only customer names present in both result sets. Because INTERSECT automatically deduplicates results, multiple Checking accounts under the same name still produce one row. An inner self-join on customer_name with DISTINCT or a GROUP BY HAVING COUNT(DISTINCT account_type) = 2 check are common alternatives.");

  addQ('Accounts with Debit but No Credit (EXCEPT)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'fintech_banking',
    "Find account IDs that have made a Debit transaction but have never received a Credit transaction using EXCEPT.",
    ['account_id'], false,
    "SELECT account_id FROM transactions WHERE txn_type = 'Debit' EXCEPT SELECT account_id FROM transactions WHERE txn_type = 'Credit';",
    "SELECT account_id FROM transactions WHERE txn_type = 'Debit' EXCEPT SELECT account_id FROM transactions WHERE txn_type = 'Credit';",
    "Subtract account IDs with Credit transactions from account IDs with Debit transactions using EXCEPT.",
    "Using EXCEPT between Debit and Credit transaction selections returns unique account_id values that appear in Debit history but never appear in Credit history. Compared to NOT IN (SELECT account_id FROM transactions WHERE txn_type = 'Credit'), EXCEPT is null-safe and automatically deduplicates repeated Debit rows. A GROUP BY account_id with HAVING filtering zero Credit counts achieves the same result in one table scan.");

  addQ('Actor Countries Union with UK', 'Medium', 'Set Operations (UNION/EXCEPT)', 'cinema_streaming',
    "Find all unique actor countries combined with 'UK' using UNION.",
    ['country'], false,
    "SELECT country FROM actors UNION SELECT 'UK' AS country;",
    "SELECT country FROM actors UNION SELECT 'UK' AS country;",
    "Combine actor countries with a literal 'UK' SELECT using UNION.",
    "UNION appends the literal string 'UK' to the set of countries from actors while removing duplicates so 'UK' appears only once even if actors already come from the UK. Both queries project a single string column, and the first query sets the column name (country). Switching to UNION ALL would emit 'UK' as an extra duplicate row whenever UK actors already exist.");

  addQ('Author Countries and Publisher Cities', 'Medium', 'Set Operations (UNION/EXCEPT)', 'library_system',
    'List all countries where authors live combined with publisher cities using UNION.',
    ['location_name'], false,
    'SELECT country AS location_name FROM authors UNION SELECT city AS location_name FROM publishers;',
    'SELECT country AS location_name FROM authors UNION SELECT city AS location_name FROM publishers;',
    "Stack author countries and publisher cities into a single aliased column using UNION.",
    "UNION merges geographical values from authors.country and publishers.city into one deduplicated column named location_name (set by the first SELECT alias). Using UNION ensures cities and countries sharing the same name (such as Singapore) appear once. Remember both SELECT statements must match in column count and compatible data types.");

  addQ('Members Who Borrowed Tech Books but Not Dystopian', 'Medium', 'Set Operations (UNION/EXCEPT)', 'library_system',
    "Find member IDs who borrowed a 'Tech' book EXCEPT those who borrowed a 'Dystopian' book.",
    ['member_id'], false,
    "SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Tech' EXCEPT SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Dystopian';",
    "SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Tech' EXCEPT SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Dystopian';",
    "Join book_loans to books for each genre and subtract Dystopian borrowers from Tech borrowers with EXCEPT.",
    "Combining two multi-table SELECT queries with EXCEPT returns member_id values who borrowed at least one 'Tech' book and removes anyone who ever borrowed a 'Dystopian' book. Filtering WHERE b.genre != 'Dystopian' in a single query is a common bug because it still lets through a member who borrowed both a Tech book and a Dystopian book. Using GROUP BY bl.member_id with conditional HAVING counts is a single-scan alternative.");

  addQ('Users from US or UK (UNION)', 'Medium', 'Set Operations (UNION/EXCEPT)', 'saas_analytics',
    "Return emails for users in 'US' or 'UK' by combining two queries with UNION.",
    ['email'], false,
    "SELECT email FROM users WHERE country = 'US' UNION SELECT email FROM users WHERE country = 'UK';",
    "SELECT email FROM users WHERE country = 'US' UNION SELECT email FROM users WHERE country = 'UK';",
    "Combine two country-filtered SELECT queries on users with UNION.",
    "Using UNION connects a query for country = 'US' with one for country = 'UK', returning a deduplicated list of user emails from either country. Both queries must return the exact same column (email) in the same position. In production queries over a single table, WHERE country IN ('US', 'UK') is usually preferred as a faster one-pass alternative.");

  addQ('Warehouse Cities and Supplier Countries Set', 'Medium', 'Set Operations (UNION/EXCEPT)', 'logistics_supply',
    'Combine warehouse cities with supplier countries into a single unified list of locations using UNION.',
    ['location'], false,
    'SELECT city AS location FROM warehouses UNION SELECT country AS location FROM suppliers;',
    'SELECT city AS location FROM warehouses UNION SELECT country AS location FROM suppliers;',
    "Merge warehouse cities and supplier countries into one column with UNION.",
    "UNION vertically concatenates city from warehouses with country from suppliers under the column alias location, automatically eliminating duplicate place names across the two tables. Defining the alias location on the first SELECT governs the final result column header. Using UNION ALL keeps duplicates instead if total occurrences rather than unique locations were desired.");

  // ==========================================
  // TOPIC 15: Window Functions & Ranking (18)
  // ==========================================
  addQ('Rank Employees by Salary Overall', 'Medium', 'Window Functions & Ranking', 'company_hr',
    'Rank all employees by salary descending (allowing gaps on ties) as salary_rank. Return emp_id, first_name, salary, and salary_rank, ordered by salary_rank.',
    ['emp_id', 'first_name', 'salary', 'salary_rank'], true,
    'SELECT emp_id, first_name, salary, RANK() OVER (ORDER BY salary DESC) AS salary_rank FROM employees ORDER BY salary_rank;',
    'SELECT emp_id, first_name, salary, RANK() OVER (ORDER BY salary DESC) AS salary_rank FROM employees ORDER BY salary_rank;',
    "Apply a competition window ranking function ordered by salary descending and sort the output by that rank.",
    "RANK() OVER (ORDER BY salary DESC) assigns identical ranks to tied salaries while skipping subsequent rank numbers (for example, 1, 2, 2, 4), preserving standard competition ranking. Adding ORDER BY salary_rank at the end guarantees the output is sorted from highest to lowest salary. A common mistake is confusing RANK() with DENSE_RANK(), which leaves no gaps after ties, or ROW_NUMBER(), which forces distinct ranks on equal salaries.");

  addQ('Dense Rank Employees by Salary', 'Medium', 'Window Functions & Ranking', 'company_hr',
    'Assign consecutive ranks to employee salaries from highest to lowest without gaps on ties as dense_rank. Return emp_id, first_name, salary, and dense_rank, ordered by dense_rank.',
    ['emp_id', 'first_name', 'salary', 'dense_rank'], true,
    'SELECT emp_id, first_name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank FROM employees ORDER BY dense_rank;',
    'SELECT emp_id, first_name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rank FROM employees ORDER BY dense_rank;',
    "Use a gapless window ranking function ordered by salary descending.",
    "DENSE_RANK() OVER (ORDER BY salary DESC) ranks employees from highest to lowest salary without skipping numbers after ties (1, 2, 2, 3), making it ideal for tiering compensation bands. Unlike GROUP BY, window ranking keeps every employee row intact with their individual emp_id and first_name. Remember to sort the outer query by dense_rank so rows appear in rank order.");

  addQ('Row Number within Department', 'Medium', 'Window Functions & Ranking', 'company_hr',
    'Assign an incremental row number starting at 1 to employees within each department (dept_id) ordered by salary descending as dept_row_num. Return dept_id, first_name, salary, and dept_row_num, ordered by dept_id and dept_row_num.',
    ['dept_id', 'first_name', 'salary', 'dept_row_num'], true,
    'SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_row_num FROM employees ORDER BY dept_id, dept_row_num;',
    'SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_row_num FROM employees ORDER BY dept_id, dept_row_num;',
    "Partition a row-numbering window function by dept_id and order by salary descending inside each department.",
    "ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) resets the sequential counter back to 1 at every dept_id boundary, numbering employees from highest paid to lowest paid within each department. Without PARTITION BY dept_id, row numbering would run across the entire company instead of restarting per department. Note that equal salaries receive arbitrary relative order unless you add a tie-breaker column like emp_id to ORDER BY.");

  addQ('Top Earner in Each Department via Window', 'Hard', 'Window Functions & Ranking', 'company_hr',
    'Find the top 1 highest earner in each department using a window ranking function inside a CTE or subquery. Return dept_id, first_name, and salary.',
    ['dept_id', 'first_name', 'salary'], false,
    'WITH RankedStaff AS (SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees) SELECT dept_id, first_name, salary FROM RankedStaff WHERE rn = 1;',
    'WITH RankedStaff AS (SELECT dept_id, first_name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees) SELECT dept_id, first_name, salary FROM RankedStaff WHERE rn = 1;',
    "Assign a per-department rank ordered by salary descending inside a CTE, then filter for the top rank in the outer query.",
    "This query uses a Common Table Expression (CTE) combined with the ROW_NUMBER() window function partitioned by dept_id and ordered by salary descending to assign a unique rank to each employee within their department. The outer SELECT then filters for rows where the rank equals 1. A common mistake is attempting to place ROW_NUMBER() directly in the WHERE clause, which fails because window functions execute after WHERE filtering; alternatively, RANK() or DENSE_RANK() can be used if tied top earners should all be returned.");

  addQ('Product Price Rank in Category', 'Medium', 'Window Functions & Ranking', 'ecommerce',
    'Rank products by price descending without gaps on ties within each category_id as cat_price_rank. Return category_id, name, price, and cat_price_rank, ordered by category_id and cat_price_rank.',
    ['category_id', 'name', 'price', 'cat_price_rank'], true,
    'SELECT category_id, name, price, DENSE_RANK() OVER (PARTITION BY category_id ORDER BY price DESC) AS cat_price_rank FROM products ORDER BY category_id, cat_price_rank;',
    'SELECT category_id, name, price, DENSE_RANK() OVER (PARTITION BY category_id ORDER BY price DESC) AS cat_price_rank FROM products ORDER BY category_id, cat_price_rank;',
    "Apply a gapless window ranking function partitioned by category_id and ordered by price descending.",
    "Partitioning DENSE_RANK() by category_id and ordering by price descending ranks products within each category without leaving gaps when two products share the exact same price. Ordering the outer SELECT by category_id and cat_price_rank displays each category's price hierarchy cleanly. A common mistake is using RANK() (which leaves gaps on ties) or forgetting PARTITION BY category_id (which ranks globally across the catalog).");

  addQ('Product Pricing Quartiles (NTILE)', 'Medium', 'Window Functions & Ranking', 'ecommerce',
    'Divide active products into 4 price quartiles ordered by price ascending as price_quartile. Return name, price, and price_quartile, ordered by price.',
    ['name', 'price', 'price_quartile'], true,
    'SELECT name, price, NTILE(4) OVER (ORDER BY price ASC) AS price_quartile FROM products WHERE is_active = 1 ORDER BY price;',
    'SELECT name, price, NTILE(4) OVER (ORDER BY price ASC) AS price_quartile FROM products WHERE is_active = 1 ORDER BY price;',
    "Filter for active products and distribute them into 4 buckets by price ascending using a window bucketing function.",
    "Filtering WHERE is_active = 1 narrows the dataset to active products before NTILE(4) OVER (ORDER BY price ASC) splits the sorted rows into four evenly sized quartiles (1 through 4). Placing is_active = 1 in WHERE ensures discontinued items do not distort quartile boundaries. When row count is not divisible by 4, NTILE assigns any remainder rows one extra item to the earliest buckets.");

  addQ('Top 2 Most Expensive Products per Category', 'Hard', 'Window Functions & Ranking', 'ecommerce',
    'Find the top 2 highest-priced products in each category using a window ranking function in a CTE. Return category_id, name, and price.',
    ['category_id', 'name', 'price'], false,
    'WITH RankedProducts AS (SELECT category_id, name, price, ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) AS rn FROM products) SELECT category_id, name, price FROM RankedProducts WHERE rn <= 2;',
    'WITH RankedProducts AS (SELECT category_id, name, price, ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) AS rn FROM products) SELECT category_id, name, price FROM RankedProducts WHERE rn <= 2;',
    "Partition the products table by category_id and order by price descending inside a CTE, then keep the top two ranks.",
    "Wrapping ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) inside a CTE numbers every product from most to least expensive within its category. Filtering the outer query for ranks less than or equal to 2 retrieves up to two products per category without collapsing individual product rows like GROUP BY would. Watch out for ties at the second position: ROW_NUMBER() picks two rows arbitrarily unless you add a deterministic tie-breaker in ORDER BY, whereas DENSE_RANK() would include all tied products.");

  addQ('Student Rank in Course by Score', 'Medium', 'Window Functions & Ranking', 'university',
    'Rank students by grade_score descending (allowing gaps on ties) within each course_id as course_rank. Return course_id, student_id, grade_score, and course_rank, ordered by course_id and course_rank.',
    ['course_id', 'student_id', 'grade_score', 'course_rank'], true,
    'SELECT course_id, student_id, grade_score, RANK() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS course_rank FROM enrollments ORDER BY course_id, course_rank;',
    'SELECT course_id, student_id, grade_score, RANK() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS course_rank FROM enrollments ORDER BY course_id, course_rank;',
    "Use a window ranking function allowing gaps, partitioned by course_id and ordered by grade_score descending.",
    "RANK() OVER (PARTITION BY course_id ORDER BY grade_score DESC) evaluates class standings independently inside each course_id partition while preserving gaps on tied scores (such as 1, 2, 2, 4). Ordering the result by course_id and course_rank groups each class's standings together cleanly. Using DENSE_RANK() instead is a common mistake when standard competition rank gaps are expected.");

  addQ('Top Student in Each Course', 'Hard', 'Window Functions & Ranking', 'university',
    'Find the single highest-scoring student in each course using a window ranking function. Return course_id, student_id, and grade_score.',
    ['course_id', 'student_id', 'grade_score'], false,
    'WITH ClassRank AS (SELECT course_id, student_id, grade_score, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS rn FROM enrollments) SELECT course_id, student_id, grade_score FROM ClassRank WHERE rn = 1;',
    'WITH ClassRank AS (SELECT course_id, student_id, grade_score, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS rn FROM enrollments) SELECT course_id, student_id, grade_score FROM ClassRank WHERE rn = 1;',
    "Rank enrollments per course_id by grade_score descending in a CTE, then select only rank 1.",
    "Using ROW_NUMBER() with PARTITION BY course_id and ORDER BY grade_score DESC assigns rank 1 to the highest score in each course while preserving the associated student_id. Because SQL evaluates window functions after WHERE, the ranking must live in a CTE or derived table before filtering for the top row. An alternative approach uses a correlated subquery comparing grade_score to the course MAX(grade_score), which returns all tied top scorers instead of breaking ties to one student.");

  addQ('Largest Transaction per Account', 'Hard', 'Window Functions & Ranking', 'fintech_banking',
    'Find the single largest transaction per account_id using a window ranking function. Return account_id, txn_id, and amount.',
    ['account_id', 'txn_id', 'amount'], false,
    'WITH MaxTxn AS (SELECT account_id, txn_id, amount, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY amount DESC) AS rn FROM transactions) SELECT account_id, txn_id, amount FROM MaxTxn WHERE rn = 1;',
    'WITH MaxTxn AS (SELECT account_id, txn_id, amount, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY amount DESC) AS rn FROM transactions) SELECT account_id, txn_id, amount FROM MaxTxn WHERE rn = 1;',
    "Partition transactions by account_id ordered by amount descending in a CTE, then filter for the first row per account.",
    "This solution applies the top-N per group pattern using ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY amount DESC) inside a CTE so each transaction receives a per-account sequence number. The outer query filters to rank 1 to return the account_id, txn_id, and amount of each account's largest transaction. Using GROUP BY account_id with MAX(amount) is a common pitfall because it cannot reliably identify the matching txn_id without an extra join or subquery.");

  addQ('Rank Accounts by Balance', 'Medium', 'Window Functions & Ranking', 'fintech_banking',
    'Rank all active accounts by balance descending without gaps on ties as balance_rank. Return account_id, customer_name, balance, and balance_rank, ordered by balance_rank.',
    ['account_id', 'customer_name', 'balance', 'balance_rank'], true,
    "SELECT account_id, customer_name, balance, DENSE_RANK() OVER (ORDER BY balance DESC) AS balance_rank FROM accounts WHERE status = 'Active' ORDER BY balance_rank;",
    "SELECT account_id, customer_name, balance, DENSE_RANK() OVER (ORDER BY balance DESC) AS balance_rank FROM accounts WHERE status = 'Active' ORDER BY balance_rank;",
    "Filter for Active accounts and apply a gapless window ranking function ordered by balance descending.",
    "Filtering WHERE status = 'Active' before applying DENSE_RANK() OVER (ORDER BY balance DESC) excludes closed or frozen accounts from wealth tier rankings and assigns consecutive ranks without gaps on tied balances. Filtering status in an outer query after ranking in a CTE would distort the rank numbers if closed accounts held high balances. Do not confuse DENSE_RANK() with RANK() when gapless ranking is specified.");

  addQ('Rank Movies by Box Office Revenue', 'Medium', 'Window Functions & Ranking', 'cinema_streaming',
    'Rank all movies by box_office_millions descending (allowing gaps on ties) as box_office_rank. Return title, box_office_millions, and box_office_rank, ordered by box_office_rank.',
    ['title', 'box_office_millions', 'box_office_rank'], true,
    'SELECT title, box_office_millions, RANK() OVER (ORDER BY box_office_millions DESC) AS box_office_rank FROM movies ORDER BY box_office_rank;',
    'SELECT title, box_office_millions, RANK() OVER (ORDER BY box_office_millions DESC) AS box_office_rank FROM movies ORDER BY box_office_rank;',
    "Rank movies by box_office_millions descending using the competition window function that leaves gaps on ties.",
    "RANK() OVER (ORDER BY box_office_millions DESC) calculates box office standings across the entire movies table with competition-style gaps after tied grosses. Sorting the final result by box_office_rank orders blockbusters from rank 1 downward. A common pitfall is omitting DESC inside OVER(), which ranks the lowest-grossing films at rank 1.");

  addQ('Top Movie in Each Genre', 'Hard', 'Window Functions & Ranking', 'cinema_streaming',
    'Find the single highest-grossing movie in each genre using a window ranking function. Return genre_id, title, and box_office_millions.',
    ['genre_id', 'title', 'box_office_millions'], false,
    'WITH GenreHits AS (SELECT genre_id, title, box_office_millions, ROW_NUMBER() OVER (PARTITION BY genre_id ORDER BY box_office_millions DESC) AS rn FROM movies) SELECT genre_id, title, box_office_millions FROM GenreHits WHERE rn = 1;',
    'WITH GenreHits AS (SELECT genre_id, title, box_office_millions, ROW_NUMBER() OVER (PARTITION BY genre_id ORDER BY box_office_millions DESC) AS rn FROM movies) SELECT genre_id, title, box_office_millions FROM GenreHits WHERE rn = 1;',
    "Use a window ranking function partitioned by genre_id and ordered by box_office_millions descending in a CTE, then keep rank 1.",
    "By partitioning the movies table by genre_id and ordering by box_office_millions descending with ROW_NUMBER(), the query identifies the highest-grossing title inside each genre partition. An outer WHERE clause then isolates rank 1 cleanly without needing a self-join back to an aggregated MAX() subquery. A common mistake is grouping by genre_id and selecting MAX(box_office_millions) alongside title, which yields an indeterminate movie title in SQLite.");

  addQ('Rank Books by Page Count per Genre', 'Medium', 'Window Functions & Ranking', 'library_system',
    'Rank books by pages descending without gaps on ties within each genre as page_rank. Return genre, title, pages, and page_rank, ordered by genre and page_rank.',
    ['genre', 'title', 'pages', 'page_rank'], true,
    'SELECT genre, title, pages, DENSE_RANK() OVER (PARTITION BY genre ORDER BY pages DESC) AS page_rank FROM books ORDER BY genre, page_rank;',
    'SELECT genre, title, pages, DENSE_RANK() OVER (PARTITION BY genre ORDER BY pages DESC) AS page_rank FROM books ORDER BY genre, page_rank;',
    "Apply a gapless window ranking function partitioned by genre and ordered by pages descending.",
    "Using DENSE_RANK() OVER (PARTITION BY genre ORDER BY pages DESC) partitions books by genre and assigns gapless ranks from longest to shortest page count inside each genre. Ordering the outer query by genre and page_rank groups each genre's books cleanly in descending length order. Forgetting PARTITION BY genre ranks all books globally rather than per genre.");

  addQ('Longest Book per Publisher', 'Hard', 'Window Functions & Ranking', 'library_system',
    'Find the single book with the most pages for each publisher_id using a window ranking function. Return publisher_id, title, and pages.',
    ['publisher_id', 'title', 'pages'], false,
    'WITH RankedBooks AS (SELECT publisher_id, title, pages, ROW_NUMBER() OVER (PARTITION BY publisher_id ORDER BY pages DESC) AS rn FROM books) SELECT publisher_id, title, pages FROM RankedBooks WHERE rn = 1;',
    'WITH RankedBooks AS (SELECT publisher_id, title, pages, ROW_NUMBER() OVER (PARTITION BY publisher_id ORDER BY pages DESC) AS rn FROM books) SELECT publisher_id, title, pages FROM RankedBooks WHERE rn = 1;',
    "Partition the books table by publisher_id ordered by pages descending inside a CTE, then filter for the top rank.",
    "This approach uses a CTE with ROW_NUMBER() OVER (PARTITION BY publisher_id ORDER BY pages DESC) to rank books by length within each publisher. Selecting only rank 1 in the outer query surfaces the longest book and its title for every publisher_id. Alternatively, you could use a tuple IN subquery or join against MAX(pages) per publisher_id, though window functions keep the logic in a single table scan.");

  addQ('Rank Users by Telemetry Event Count', 'Hard', 'Window Functions & Ranking', 'saas_analytics',
    'Count events per user_id as event_count and rank users by total events descending without gaps on ties as activity_rank. Return user_id, event_count, and activity_rank, ordered by activity_rank.',
    ['user_id', 'event_count', 'activity_rank'], true,
    'WITH UserCounts AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id) SELECT user_id, event_count, DENSE_RANK() OVER (ORDER BY event_count DESC) AS activity_rank FROM UserCounts ORDER BY activity_rank;',
    'WITH UserCounts AS (SELECT user_id, COUNT(*) AS event_count FROM events GROUP BY user_id) SELECT user_id, event_count, DENSE_RANK() OVER (ORDER BY event_count DESC) AS activity_rank FROM UserCounts ORDER BY activity_rank;',
    "Aggregate event counts per user_id in a CTE first, then apply a gapless window ranking function in the outer query.",
    "First, a CTE aggregates total telemetry rows per user_id using GROUP BY and COUNT(*). In the outer query, DENSE_RANK() OVER (ORDER BY event_count DESC) assigns gapless ranks so tied users share a rank and the next tier increments by 1. A frequent mistake is using RANK() instead of DENSE_RANK(), which leaves gaps after ties, or trying to aggregate and rank in a single unnested expression without clear ordering.");

  addQ('Largest Inventory Item per Warehouse', 'Hard', 'Window Functions & Ranking', 'logistics_supply',
    'Find the single inventory item with the highest quantity_on_hand in each warehouse using a window ranking function. Return warehouse_id, item_name, and quantity_on_hand.',
    ['warehouse_id', 'item_name', 'quantity_on_hand'], false,
    'WITH RankedInventory AS (SELECT warehouse_id, item_name, quantity_on_hand, ROW_NUMBER() OVER (PARTITION BY warehouse_id ORDER BY quantity_on_hand DESC) AS rn FROM inventory) SELECT warehouse_id, item_name, quantity_on_hand FROM RankedInventory WHERE rn = 1;',
    'WITH RankedInventory AS (SELECT warehouse_id, item_name, quantity_on_hand, ROW_NUMBER() OVER (PARTITION BY warehouse_id ORDER BY quantity_on_hand DESC) AS rn FROM inventory) SELECT warehouse_id, item_name, quantity_on_hand FROM RankedInventory WHERE rn = 1;',
    "Partition inventory rows by warehouse_id ordered by quantity_on_hand descending in a CTE, then keep rank 1.",
    "Using ROW_NUMBER() partitioned by warehouse_id and ordered by quantity_on_hand descending inside a CTE ranks every stocked item within each warehouse. The outer query filters to the top-ranked row per warehouse to return warehouse_id, item_name, and quantity_on_hand. Joining back to a GROUP BY MAX(quantity_on_hand) subquery is an alternative, though it returns multiple rows per warehouse whenever two items share the maximum stock count.");

  addQ('Rank Suppliers by Vendor Rating', 'Medium', 'Window Functions & Ranking', 'logistics_supply',
    'Rank all suppliers by rating descending (allowing gaps on ties) as supplier_rank. Return supplier_name, rating, and supplier_rank, ordered by supplier_rank.',
    ['supplier_name', 'rating', 'supplier_rank'], true,
    'SELECT supplier_name, rating, RANK() OVER (ORDER BY rating DESC) AS supplier_rank FROM suppliers ORDER BY supplier_rank;',
    'SELECT supplier_name, rating, RANK() OVER (ORDER BY rating DESC) AS supplier_rank FROM suppliers ORDER BY supplier_rank;',
    "Use a competition window ranking function ordered by rating descending.",
    "RANK() OVER (ORDER BY rating DESC) assigns supplier quality ranks from highest rating to lowest while leaving gaps whenever vendors tie on score. Ordering the outer query by supplier_rank presents the ranked vendor scorecard cleanly. Remember to specify DESC inside OVER() so top-rated suppliers receive rank 1 rather than the lowest-rated ones.");

  // Chain to Part 4
  require('./questions_part4.cjs')(addQ);
};
