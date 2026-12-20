module.exports = function(addQ) {
  // ==========================================
  // TOPIC 16: Window Offsets (LEAD/LAG) & Moving Aggregates (18)
  // ==========================================
  addQ('Salary Comparison with Previous Colleague (LAG)', 'Medium', 'Window Offsets (LEAD/LAG)', 'company_hr',
    'Compare each employee salary with the salary of the previous employee when ordered by hire_date ascending as prev_salary. Return emp_id, first_name, salary, and prev_salary.',
    ['emp_id', 'first_name', 'salary', 'prev_salary'], true,
    'SELECT emp_id, first_name, salary, LAG(salary, 1) OVER (ORDER BY hire_date ASC) AS prev_salary FROM employees ORDER BY hire_date ASC;',
    'SELECT emp_id, first_name, salary, LAG(salary, 1) OVER (ORDER BY hire_date ASC) AS prev_salary FROM employees ORDER BY hire_date ASC;',
    "Use a lookback window offset function ordered by hire_date ascending to retrieve the prior employee's salary.",
    "LAG(salary, 1) OVER (ORDER BY hire_date ASC) reads the salary from one row earlier in hire_date order without requiring a complex self-join or correlated subquery. Because no preceding employee exists for the earliest hire, the first row naturally receives NULL for prev_salary. Leaving out the outer ORDER BY hire_date ASC can display rows out of chronological order even though OVER() ordered the window calculation.");

  addQ('Salary Comparison with Next Colleague (LEAD)', 'Medium', 'Window Offsets (LEAD/LAG)', 'company_hr',
    'For each employee ordered by hire_date ascending, retrieve the salary of the next employee as next_salary. Return emp_id, first_name, salary, and next_salary.',
    ['emp_id', 'first_name', 'salary', 'next_salary'], true,
    'SELECT emp_id, first_name, salary, LEAD(salary, 1) OVER (ORDER BY hire_date ASC) AS next_salary FROM employees ORDER BY hire_date ASC;',
    'SELECT emp_id, first_name, salary, LEAD(salary, 1) OVER (ORDER BY hire_date ASC) AS next_salary FROM employees ORDER BY hire_date ASC;',
    "Use a lookahead window offset function ordered by hire_date ascending to pull the next employee's salary.",
    "LEAD(salary, 1) OVER (ORDER BY hire_date ASC) looks one row forward in chronological hire_date order to attach the subsequent hire's salary onto the current row. The most recently hired employee has no following row, so next_salary evaluates to NULL on the final row. Confusing LEAD() with LAG() reverses the direction and returns the previous salary instead.");

  addQ('Running Total Payroll by Hire Date', 'Medium', 'Window Offsets (LEAD/LAG)', 'company_hr',
    'Calculate a cumulative running total of salary ordered by hire_date ascending as running_payroll. Return first_name, salary, and running_payroll.',
    ['first_name', 'salary', 'running_payroll'], true,
    'SELECT first_name, salary, SUM(salary) OVER (ORDER BY hire_date) AS running_payroll FROM employees ORDER BY hire_date;',
    'SELECT first_name, salary, SUM(salary) OVER (ORDER BY hire_date) AS running_payroll FROM employees ORDER BY hire_date;',
    "Apply a cumulative SUM() window ordered by hire_date ascending.",
    "Adding an ORDER BY clause inside SUM(salary) OVER (ORDER BY hire_date) turns SUM() from a table-wide constant into a chronological running total from the earliest hire forward. Notice that in SQLite, omitting ORDER BY inside OVER() sums the entire table on every row instead of accumulating step by step. Be aware that when two employees share the exact same hire_date, SQL's default RANGE frame adds tied rows together.");

  addQ('Employee Salary Increase vs Prior Year', 'Hard', 'Window Offsets (LEAD/LAG)', 'company_hr',
    'For each employee record in the salaries table ordered by effective_year ascending, calculate the base salary difference relative to their prior recorded year (current minus previous) as salary_diff. Return emp_id, effective_year, amount, and salary_diff ordered by emp_id and effective_year.',
    ['emp_id', 'effective_year', 'amount', 'salary_diff'], true,
    'SELECT emp_id, effective_year, amount, (amount - LAG(amount) OVER (PARTITION BY emp_id ORDER BY effective_year)) AS salary_diff FROM salaries ORDER BY emp_id, effective_year;',
    'SELECT emp_id, effective_year, amount, (amount - LAG(amount) OVER (PARTITION BY emp_id ORDER BY effective_year)) AS salary_diff FROM salaries ORDER BY emp_id, effective_year;',
    "Use a window offset function partitioned by emp_id and ordered by effective_year to compare each salary with the prior record.",
    "The LAG() window function partitioned by emp_id and ordered by effective_year fetches each employee's previous recorded salary amount onto the current row, allowing direct subtraction for salary_diff. Because each employee needs an independent timeline, omitting PARTITION BY emp_id is a common mistake that compares one employee's earliest salary against the previous employee's latest salary. A self-join on year offsets is an alternative, but it breaks whenever salary raises skip years.");

  addQ('Running Total Order Revenue', 'Medium', 'Window Offsets (LEAD/LAG)', 'ecommerce',
    'Calculate a running total of total_amount ordered by order_date and order_id ascending as cumulative_revenue. Return order_id, order_date, total_amount, and cumulative_revenue.',
    ['order_id', 'order_date', 'total_amount', 'cumulative_revenue'], true,
    'SELECT order_id, order_date, total_amount, SUM(total_amount) OVER (ORDER BY order_date, order_id) AS cumulative_revenue FROM orders ORDER BY order_date, order_id;',
    'SELECT order_id, order_date, total_amount, SUM(total_amount) OVER (ORDER BY order_date, order_id) AS cumulative_revenue FROM orders ORDER BY order_date, order_id;',
    "Compute a running SUM() window of total_amount ordered by both order_date and order_id ascending.",
    "Using SUM(total_amount) OVER (ORDER BY order_date, order_id) accumulates order revenue chronologically while using order_id as a unique tie-breaker for same-day orders. Including order_id inside OVER(ORDER BY ...) avoids grouping same-date orders into an identical running total step under the default RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW frame. Sorting the outer query by the exact same keys keeps output rows aligned with cumulative_revenue.");

  addQ('Time Between Consecutive Orders per Customer', 'Hard', 'Window Offsets (LEAD/LAG)', 'ecommerce',
    'For each customer ordered by order_date ascending, find their previous order_date as prev_order_date. Return customer_id, order_id, order_date, and prev_order_date.',
    ['customer_id', 'order_id', 'order_date', 'prev_order_date'], true,
    'SELECT customer_id, order_id, order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS prev_order_date FROM orders ORDER BY customer_id, order_date;',
    'SELECT customer_id, order_id, order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS prev_order_date FROM orders ORDER BY customer_id, order_date;',
    "Look back one row per customer_id ordered by order_date using a window offset function.",
    "Applying LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) returns each customer's immediately preceding order date alongside the current order. Partitioning by customer_id ensures each customer's first order reports NULL for prev_order_date instead of leaking another customer's timestamp. Forgetting the final ORDER BY in the outer query or omitting PARTITION BY are the most common bugs when inspecting inter-order intervals.");

  addQ('Running Average Product Price in Category', 'Medium', 'Window Offsets (LEAD/LAG)', 'ecommerce',
    'Compute the expanding running average price of products ordered by product_id within each category_id as running_avg. Return category_id, product_id, price, and running_avg.',
    ['category_id', 'product_id', 'price', 'running_avg'], true,
    'SELECT category_id, product_id, price, AVG(price) OVER (PARTITION BY category_id ORDER BY product_id) AS running_avg FROM products ORDER BY category_id, product_id;',
    'SELECT category_id, product_id, price, AVG(price) OVER (PARTITION BY category_id ORDER BY product_id) AS running_avg FROM products ORDER BY category_id, product_id;',
    "Use an expanding AVG() window partitioned by category_id and ordered by product_id.",
    "Combining PARTITION BY category_id with ORDER BY product_id inside AVG(price) OVER (...) calculates a running average price within each category that resets whenever category_id changes. Because product_id is unique, each new product incrementally updates the category's expanding mean rather than producing a single category-wide average. Leaving out ORDER BY inside OVER() is a common mistake that returns the overall category average on every row.");

  addQ('Previous Transaction Amount per Account (LAG)', 'Medium', 'Window Offsets (LEAD/LAG)', 'fintech_banking',
    'For each account_id ordered by txn_date ascending, return account_id, txn_id, amount, and the previous transaction amount as prev_amount.',
    ['account_id', 'txn_id', 'amount', 'prev_amount'], true,
    'SELECT account_id, txn_id, amount, LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_amount FROM transactions ORDER BY account_id, txn_date;',
    'SELECT account_id, txn_id, amount, LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_amount FROM transactions ORDER BY account_id, txn_date;',
    "Use a lookback window offset function partitioned by account_id and ordered by txn_date.",
    "LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_date) fetches each account's immediately preceding transaction amount without crossing account boundaries. Partitioning by account_id ensures every account's first transaction gets NULL for prev_amount instead of inheriting another customer's amount. Ordering the outer query by account_id and txn_date keeps each account's timeline contiguous.");

  addQ('Next Transaction Date per Account (LEAD)', 'Medium', 'Window Offsets (LEAD/LAG)', 'fintech_banking',
    'For each account_id ordered by txn_date ascending, retrieve the next transaction date as next_txn_date. Return account_id, txn_id, txn_date, and next_txn_date.',
    ['account_id', 'txn_id', 'txn_date', 'next_txn_date'], true,
    'SELECT account_id, txn_id, txn_date, LEAD(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS next_txn_date FROM transactions ORDER BY account_id, txn_date;',
    'SELECT account_id, txn_id, txn_date, LEAD(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS next_txn_date FROM transactions ORDER BY account_id, txn_date;',
    "Use a lookahead window offset function partitioned by account_id and ordered by txn_date.",
    "LEAD(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) peeks forward one row within each account_id partition to capture the timestamp of that customer's next transaction. Partitioning by account_id is essential so each account's final transaction yields NULL rather than pulling the next account's first date. Watch out for omitting ORDER BY txn_date inside OVER(), which makes lookahead order indeterminate.");

  addQ('Running Balance of Account Transactions', 'Hard', 'Window Offsets (LEAD/LAG)', 'fintech_banking',
    'Calculate the running net cash flow for account 501 ordered by txn_date ascending, counting Credit transactions as +amount and Debit transactions as -amount, returned as running_flow along with txn_id, txn_type, and amount.',
    ['txn_id', 'txn_type', 'amount', 'running_flow'], true,
    "SELECT txn_id, txn_type, amount, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE -amount END) OVER (ORDER BY txn_date) AS running_flow FROM transactions WHERE account_id = 501 ORDER BY txn_date;",
    "SELECT txn_id, txn_type, amount, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE -amount END) OVER (ORDER BY txn_date) AS running_flow FROM transactions WHERE account_id = 501 ORDER BY txn_date;",
    "Use a conditional CASE expression inside a running SUM() window function ordered by txn_date for account 501.",
    "This query combines conditional aggregation with a running window sum: a CASE expression maps Credit rows to +amount and Debit rows to -amount inside SUM(...) OVER (ORDER BY txn_date). Filtering WHERE account_id = 501 restricts the ledger window to that single account before accumulating cash flow chronologically. Using a regular GROUP BY SUM() instead of SUM() OVER() collapses the transaction rows, and omitting the signed CASE treats debits as inflows.");

  addQ('Movie Release Sequence Lag', 'Medium', 'Window Offsets (LEAD/LAG)', 'cinema_streaming',
    'Order movies chronologically by release_year (with movie_id as tiebreaker) and return title, release_year, and the immediately preceding film title as prev_movie.',
    ['title', 'release_year', 'prev_movie'], true,
    'SELECT title, release_year, LAG(title) OVER (ORDER BY release_year, movie_id) AS prev_movie FROM movies ORDER BY release_year, movie_id;',
    'SELECT title, release_year, LAG(title) OVER (ORDER BY release_year, movie_id) AS prev_movie FROM movies ORDER BY release_year, movie_id;',
    "Retrieve the prior title using a lookback window function ordered by release_year and movie_id.",
    "Using LAG(title) OVER (ORDER BY release_year, movie_id) attaches the previous film's title along a deterministic chronological sequence where movie_id breaks ties for same-year releases. Omitting movie_id as a secondary sort key inside OVER() and the outer ORDER BY can cause inconsistent pairing when multiple films share the same release_year. Using LAG() avoids fragile self-joins on non-sequential year gaps.");

  addQ('Cumulative Box Office by Release Year', 'Medium', 'Window Offsets (LEAD/LAG)', 'cinema_streaming',
    'Calculate the cumulative box_office_millions ordered by release_year and movie_id ascending as running_box_office. Return title, release_year, and running_box_office.',
    ['title', 'release_year', 'running_box_office'], true,
    'SELECT title, release_year, SUM(box_office_millions) OVER (ORDER BY release_year, movie_id) AS running_box_office FROM movies ORDER BY release_year, movie_id;',
    'SELECT title, release_year, SUM(box_office_millions) OVER (ORDER BY release_year, movie_id) AS running_box_office FROM movies ORDER BY release_year, movie_id;',
    "Use a cumulative SUM() window over box_office_millions ordered by release_year and movie_id.",
    "Adding ORDER BY release_year, movie_id inside SUM(box_office_millions) OVER (...) produces a running total across the catalog in chronological release order. Including movie_id as a secondary sort key breaks ties deterministically so movies released in the same year accumulate step by step rather than jumping together under SQLite's default RANGE window frame. Mirror that exact sort order in the outer ORDER BY clause.");

  addQ('Previous Book Loan by Member (LAG)', 'Medium', 'Window Offsets (LEAD/LAG)', 'library_system',
    'For each member ordered by borrow_date ascending, find their previous borrow_date as prev_borrow_date. Return member_id, loan_id, borrow_date, and prev_borrow_date.',
    ['member_id', 'loan_id', 'borrow_date', 'prev_borrow_date'], true,
    'SELECT member_id, loan_id, borrow_date, LAG(borrow_date) OVER (PARTITION BY member_id ORDER BY borrow_date) AS prev_borrow_date FROM book_loans ORDER BY member_id, borrow_date;',
    'SELECT member_id, loan_id, borrow_date, LAG(borrow_date) OVER (PARTITION BY member_id ORDER BY borrow_date) AS prev_borrow_date FROM book_loans ORDER BY member_id, borrow_date;',
    "Retrieve the prior borrow_date within each member_id partition ordered chronologically using a window offset function.",
    "Applying LAG(borrow_date) OVER (PARTITION BY member_id ORDER BY borrow_date) attaches each patron's immediately preceding checkout date onto the current loan row. Partitioning by member_id resets the lookback per patron so every member's first loan reports NULL instead of borrowing another member's timestamp. Sorting the outer SELECT by member_id and borrow_date keeps each member's checkout history grouped cleanly.");

  addQ('Running Total Library Books by Page Count', 'Medium', 'Window Offsets (LEAD/LAG)', 'library_system',
    'Calculate a running total of pages across books ordered by book_id ascending as cumulative_pages.',
    ['book_id', 'title', 'pages', 'cumulative_pages'], true,
    'SELECT book_id, title, pages, SUM(pages) OVER (ORDER BY book_id) AS cumulative_pages FROM books ORDER BY book_id;',
    'SELECT book_id, title, pages, SUM(pages) OVER (ORDER BY book_id) AS cumulative_pages FROM books ORDER BY book_id;',
    "Compute an expanding SUM() window of pages ordered by book_id ascending.",
    "Using SUM(pages) OVER (ORDER BY book_id) transforms SUM() into a running page tally that adds each subsequent book's length as book_id increases. Because book_id is unique, the default RANGE frame behaves identically to ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Leaving out ORDER BY inside OVER() is a common error that outputs the grand total of all books on every row.");

  addQ('Previous Telemetry Event Name (LAG)', 'Medium', 'Window Offsets (LEAD/LAG)', 'saas_analytics',
    'For user_id 1 ordered by event_timestamp ascending, show event_id, event_name, and the previous event_name as prev_event.',
    ['event_id', 'event_name', 'prev_event'], true,
    'SELECT event_id, event_name, LAG(event_name) OVER (ORDER BY event_timestamp) AS prev_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;',
    'SELECT event_id, event_name, LAG(event_name) OVER (ORDER BY event_timestamp) AS prev_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;',
    "Filter events to user_id 1 and apply a lookback window offset function ordered by event_timestamp.",
    "Filtering WHERE user_id = 1 narrows the event stream to one user before LAG(event_name) OVER (ORDER BY event_timestamp) fetches the previous action in chronological order. Because only one user remains after WHERE filtering, PARTITION BY user_id is optional here, though including it makes the query generalize cleanly across multiple users. Forgetting ORDER BY event_timestamp in the outer query can display transitions out of sequence.");

  addQ('Next Telemetry Event Name (LEAD)', 'Medium', 'Window Offsets (LEAD/LAG)', 'saas_analytics',
    'For user_id 1 ordered by event_timestamp ascending, show event_id, event_name, and the subsequent event_name as next_event.',
    ['event_id', 'event_name', 'next_event'], true,
    'SELECT event_id, event_name, LEAD(event_name) OVER (ORDER BY event_timestamp) AS next_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;',
    'SELECT event_id, event_name, LEAD(event_name) OVER (ORDER BY event_timestamp) AS next_event FROM events WHERE user_id = 1 ORDER BY event_timestamp;',
    "Filter to user_id 1 and fetch the following event_name ordered by event_timestamp using a lookahead window function.",
    "LEAD(event_name) OVER (ORDER BY event_timestamp) peeks forward one row in user 1's chronological telemetry stream to pair each action with the subsequent event_name. Filtering WHERE user_id = 1 runs before window evaluation so only user 1's events enter the sequence, leaving NULL on the user's final event. Confusing LEAD() with LAG() reverses the transition direction.");

  addQ('Running Freight Shipping Cost by Dispatch Date', 'Medium', 'Window Offsets (LEAD/LAG)', 'logistics_supply',
    'Calculate cumulative freight shipping_cost ordered by ship_date and shipment_id ascending as cumulative_cost. Return shipment_id, ship_date, shipping_cost, and cumulative_cost.',
    ['shipment_id', 'ship_date', 'shipping_cost', 'cumulative_cost'], true,
    'SELECT shipment_id, ship_date, shipping_cost, SUM(shipping_cost) OVER (ORDER BY ship_date, shipment_id) AS cumulative_cost FROM shipments ORDER BY ship_date, shipment_id;',
    'SELECT shipment_id, ship_date, shipping_cost, SUM(shipping_cost) OVER (ORDER BY ship_date, shipment_id) AS cumulative_cost FROM shipments ORDER BY ship_date, shipment_id;',
    "Use a running SUM() window over shipping_cost ordered by ship_date and shipment_id ascending.",
    "SUM(shipping_cost) OVER (ORDER BY ship_date, shipment_id) accumulates freight spend chronologically while using shipment_id to separate shipments dispatched on the same date. Without shipment_id as a tie-breaker in OVER(), SQLite's default RANGE frame adds same-day shipments together into identical cumulative values. Keep the outer ORDER BY aligned with the window sort order.");

  addQ('Shipping Cost Difference vs Prior Shipment', 'Hard', 'Window Offsets (LEAD/LAG)', 'logistics_supply',
    'Compare each shipment cost with the previous shipment cost ordered by ship_date and shipment_id ascending (current minus previous) as cost_variance. Return shipment_id, shipping_cost, and cost_variance.',
    ['shipment_id', 'shipping_cost', 'cost_variance'], true,
    'SELECT shipment_id, shipping_cost, (shipping_cost - LAG(shipping_cost) OVER (ORDER BY ship_date, shipment_id)) AS cost_variance FROM shipments ORDER BY ship_date, shipment_id;',
    'SELECT shipment_id, shipping_cost, (shipping_cost - LAG(shipping_cost) OVER (ORDER BY ship_date, shipment_id)) AS cost_variance FROM shipments ORDER BY ship_date, shipment_id;',
    "Subtract the prior shipment cost retrieved by a window offset function ordered by ship_date and shipment_id.",
    "Using LAG(shipping_cost) OVER (ORDER BY ship_date, shipment_id) pulls the preceding shipment's cost across the whole shipments table so it can be subtracted from the current shipping_cost. Including shipment_id as a secondary sort key inside OVER() guarantees deterministic ordering when multiple shipments share the same ship_date. A common mistake is sorting only by ship_date, which makes row order and cost_variance ambiguous on same-day shipments.");

  // ==========================================
  // TOPIC 17: Duplicates & Data Cleansing (16)
  // ==========================================
  addQ('Find Locations Hosting Multiple Departments', 'Medium', 'Duplicates & Data Cleansing', 'company_hr',
    'Find office locations that house more than 1 department, returning location and dept_count.',
    ['location', 'dept_count'], false,
    'SELECT location, COUNT(*) AS dept_count FROM departments GROUP BY location HAVING COUNT(*) > 1;',
    'SELECT location, COUNT(*) AS dept_count FROM departments GROUP BY location HAVING COUNT(*) > 1;',
    "Group departments by location and use a post-aggregation filter for counts strictly above 1.",
    "Grouping the departments table by location and applying HAVING COUNT(*) > 1 detects office cities hosting more than one department. Because COUNT(*) evaluates per location group, the filter belongs in HAVING rather than WHERE. A common alternative is computing COUNT(*) OVER (PARTITION BY location) in a CTE if individual department names were also needed alongside the hub count.");

  addQ('Find Duplicate Employee Last Names', 'Medium', 'Duplicates & Data Cleansing', 'company_hr',
    'Identify any last_name values shared by multiple employees.',
    ['last_name', 'num_employees'], false,
    'SELECT last_name, COUNT(*) AS num_employees FROM employees GROUP BY last_name HAVING COUNT(*) > 1;',
    'SELECT last_name, COUNT(*) AS num_employees FROM employees GROUP BY last_name HAVING COUNT(*) > 1;',
    "Group employees by last_name and filter for groups with a row count greater than 1.",
    "Grouping employees by last_name aggregates duplicate surnames via COUNT(*) so HAVING COUNT(*) > 1 surfaces every last_name shared by two or more staff members. Remember that WHERE cannot filter aggregated counts directly because row grouping happens afterward. Adding an extra column like first_name to SELECT or GROUP BY breaks surname-level duplicate detection.");

  addQ('Products Ordered Across Multiple Orders', 'Medium', 'Duplicates & Data Cleansing', 'ecommerce',
    'Find product IDs that appear in more than 1 line item across all orders.',
    ['product_id', 'order_occurrences'], false,
    'SELECT product_id, COUNT(*) AS order_occurrences FROM order_items GROUP BY product_id HAVING COUNT(*) > 1;',
    'SELECT product_id, COUNT(*) AS order_occurrences FROM order_items GROUP BY product_id HAVING COUNT(*) > 1;',
    "Group order_items by product_id and retain groups appearing more than once.",
    "Applying GROUP BY product_id with HAVING COUNT(*) > 1 over order_items counts how many line-item rows reference each product across orders and keeps recurring products. Note that COUNT(*) counts distinct order line occurrences rather than summing quantity—a subtle distinction if a single line item had quantity 2. Putting COUNT(*) in WHERE triggers a SQL aggregate error.");

  addQ('Customers with Identical Country and City', 'Medium', 'Duplicates & Data Cleansing', 'ecommerce',
    'Find country and city pairs that have more than 1 registered customer.',
    ['country', 'city', 'customer_count'], false,
    'SELECT country, city, COUNT(*) AS customer_count FROM customers GROUP BY country, city HAVING COUNT(*) > 1;',
    'SELECT country, city, COUNT(*) AS customer_count FROM customers GROUP BY country, city HAVING COUNT(*) > 1;',
    "Group customers by the composite pair of country and city, then filter groups with more than one customer.",
    "Composite grouping with GROUP BY country, city treats each unique city-and-country combination as a distinct bucket, avoiding false merges between same-named cities in different countries (such as Springfield or Paris). Applying HAVING COUNT(*) > 1 then isolates geographic clusters with multiple registered customers. Grouping solely by city is a common bug when city names repeat internationally.");

  addQ('Students Enrolled in Same Course Multiple Times', 'Medium', 'Duplicates & Data Cleansing', 'university',
    'Identify any student who enrolled in the same course more than once across different terms.',
    ['student_id', 'course_id', 'enroll_times'], false,
    'SELECT student_id, course_id, COUNT(*) AS enroll_times FROM enrollments GROUP BY student_id, course_id HAVING COUNT(*) > 1;',
    'SELECT student_id, course_id, COUNT(*) AS enroll_times FROM enrollments GROUP BY student_id, course_id HAVING COUNT(*) > 1;',
    "Group enrollments by both student_id and course_id, then filter for groups exceeding one row.",
    "Grouping enrollments by the composite key (student_id, course_id) counts how many times each student registered for the same course across terms, and HAVING COUNT(*) > 1 flags repeat enrollments or retakes. Grouping by student_id alone would only count total courses taken per student instead of repeated pairs. An alternative approach uses a correlated EXISTS check comparing differing term or enrollment_id values.");

  addQ('Courses with Duplicate Credits Weighting', 'Medium', 'Duplicates & Data Cleansing', 'university',
    'Find course credit counts shared by at least 3 courses.',
    ['credits', 'course_count'], false,
    'SELECT credits, COUNT(*) AS course_count FROM courses GROUP BY credits HAVING COUNT(*) >= 3;',
    'SELECT credits, COUNT(*) AS course_count FROM courses GROUP BY credits HAVING COUNT(*) >= 3;',
    "Group courses by credits and keep credit values shared by at least three courses.",
    "Grouping the courses table by credits counts how many courses carry each credit load, while HAVING COUNT(*) >= 3 filters to credit tiers shared by three or more courses. Checking >= 3 rather than > 3 ensures tiers with exactly three courses are included. Remember that all non-aggregated columns in SELECT must appear in GROUP BY.");

  addQ('Accounts with Same Opening Date', 'Medium', 'Duplicates & Data Cleansing', 'fintech_banking',
    'Find opening dates on which more than 1 account was opened.',
    ['opened_date', 'accounts_opened'], false,
    'SELECT opened_date, COUNT(*) AS accounts_opened FROM accounts GROUP BY opened_date HAVING COUNT(*) > 1;',
    'SELECT opened_date, COUNT(*) AS accounts_opened FROM accounts GROUP BY opened_date HAVING COUNT(*) > 1;',
    "Group accounts by opened_date and filter for dates with more than one opened account.",
    "Using GROUP BY opened_date with COUNT(*) aggregates daily account openings, and HAVING COUNT(*) > 1 highlights dates where multiple accounts were created. Because opened_date is stored as a calendar date without time suffixes, grouping directly on opened_date buckets accounts by day cleanly; if timestamps with times were present, grouping by date(opened_date) would be necessary.");

  addQ('Transactions with Duplicate Amounts on Same Account', 'Medium', 'Duplicates & Data Cleansing', 'fintech_banking',
    'Detect potential accidental double charges: transactions for the same account_id with identical amount.',
    ['account_id', 'amount', 'duplicate_count'], false,
    'SELECT account_id, amount, COUNT(*) AS duplicate_count FROM transactions GROUP BY account_id, amount HAVING COUNT(*) > 1;',
    'SELECT account_id, amount, COUNT(*) AS duplicate_count FROM transactions GROUP BY account_id, amount HAVING COUNT(*) > 1;',
    "Group transactions by the pair of account_id and amount, then keep pairs appearing more than once.",
    "Grouping transactions by the composite key (account_id, amount) brings identical dollar amounts charged to the same account into one bucket so HAVING COUNT(*) > 1 flags potential double-billing anomalies. Grouping only by amount would falsely flag unrelated customers buying the same priced item. Note that this checks identical amounts across any dates, whereas window LAG() checks consecutive events.");

  addQ('Actors Born in Same Birth Year', 'Medium', 'Duplicates & Data Cleansing', 'cinema_streaming',
    'Find birth years that are shared by multiple actors.',
    ['birth_year', 'actor_count'], false,
    'SELECT birth_year, COUNT(*) AS actor_count FROM actors GROUP BY birth_year HAVING COUNT(*) > 1;',
    'SELECT birth_year, COUNT(*) AS actor_count FROM actors GROUP BY birth_year HAVING COUNT(*) > 1;',
    "Group actors by birth_year and filter for birth years with more than one actor.",
    "Grouping actors by birth_year and applying HAVING COUNT(*) > 1 identifies birth years represented by multiple actors in the catalog. Putting birth_year in GROUP BY collapses matching years before COUNT(*) runs, and HAVING filters the aggregated counts afterward. Watch out for omitting birth_year from SELECT or writing >= 1 instead of > 1.");

  addQ('Movies with Identical Release Year', 'Medium', 'Duplicates & Data Cleansing', 'cinema_streaming',
    'Find release years in which more than 1 movie was released in our catalog.',
    ['release_year', 'movies_count'], false,
    'SELECT release_year, COUNT(*) AS movies_count FROM movies GROUP BY release_year HAVING COUNT(*) > 1;',
    'SELECT release_year, COUNT(*) AS movies_count FROM movies GROUP BY release_year HAVING COUNT(*) > 1;',
    "Group movies by release_year and keep years with more than one film.",
    "Using GROUP BY release_year alongside HAVING COUNT(*) > 1 aggregates film counts per release year and filters to years containing two or more catalog titles. Separating row-level filtering (WHERE) from post-grouping filtering (HAVING) ensures SQLite evaluates COUNT(*) over each year bucket properly. Wrapping the grouped query in a CTE and filtering movies_count > 1 in an outer WHERE clause is a clean alternative.");

  addQ('Authors from Same Country', 'Medium', 'Duplicates & Data Cleansing', 'library_system',
    'Find author nationalities shared by at least 2 authors.',
    ['country', 'author_count'], false,
    'SELECT country, COUNT(*) AS author_count FROM authors GROUP BY country HAVING COUNT(*) >= 2;',
    'SELECT country, COUNT(*) AS author_count FROM authors GROUP BY country HAVING COUNT(*) >= 2;',
    "Group authors by country and filter for countries with at least two authors.",
    "Grouping the authors table by country and applying HAVING COUNT(*) >= 2 returns every nationality represented by two or more cataloged authors. Using >= 2 includes countries with exactly two authors, whereas > 2 would omit them. Remember not to filter individual rows in WHERE since row counts only exist after GROUP BY.");

  addQ('Members Who Borrowed Multiple Books on Same Date', 'Medium', 'Duplicates & Data Cleansing', 'library_system',
    'Find members who checked out more than 1 book on the same borrow_date.',
    ['member_id', 'borrow_date', 'books_borrowed'], false,
    'SELECT member_id, borrow_date, COUNT(*) AS books_borrowed FROM book_loans GROUP BY member_id, borrow_date HAVING COUNT(*) > 1;',
    'SELECT member_id, borrow_date, COUNT(*) AS books_borrowed FROM book_loans GROUP BY member_id, borrow_date HAVING COUNT(*) > 1;',
    "Group book_loans by both member_id and borrow_date, keeping pairs with more than one loan.",
    "Composite grouping via GROUP BY member_id, borrow_date counts how many books a patron checked out on the same calendar date, and HAVING COUNT(*) > 1 isolates multi-book checkout sessions. Grouping by member_id alone would measure lifetime borrowing instead of same-day multi-item checkouts. Using a self-join on member_id and borrow_date with differing loan_ids is an alternative that requires DISTINCT.");

  addQ('Users Sharing Same Signup Date', 'Medium', 'Duplicates & Data Cleansing', 'saas_analytics',
    'Find signup dates where multiple users joined.',
    ['signup_date', 'user_count'], false,
    'SELECT signup_date, COUNT(*) AS user_count FROM users GROUP BY signup_date HAVING COUNT(*) > 1;',
    'SELECT signup_date, COUNT(*) AS user_count FROM users GROUP BY signup_date HAVING COUNT(*) > 1;',
    "Group users by signup_date and filter for dates with more than one signup.",
    "Grouping users by signup_date aggregates daily registrations with COUNT(*), and HAVING COUNT(*) > 1 identifies dates on which multiple users signed up. This duplicate-key detection pattern works directly because signup_date stores date-only strings; when full timestamps are present, wrapping the column in date() prevents sub-second differences from splitting same-day signups.");

  addQ('Users with Duplicate Subscription Plans', 'Medium', 'Duplicates & Data Cleansing', 'saas_analytics',
    'Find users who have held more than 1 subscription record in the database.',
    ['user_id', 'sub_count'], false,
    'SELECT user_id, COUNT(*) AS sub_count FROM subscriptions GROUP BY user_id HAVING COUNT(*) > 1;',
    'SELECT user_id, COUNT(*) AS sub_count FROM subscriptions GROUP BY user_id HAVING COUNT(*) > 1;',
    "Group subscriptions by user_id and filter for users having more than one subscription row.",
    "Grouping subscriptions by user_id with HAVING COUNT(*) > 1 identifies accounts that hold multiple subscription records (such as plan upgrades, downgrades, or renewals). Counting rows directly in subscriptions avoids unnecessary joins with users when only user_id and sub_count are needed. Using COUNT(DISTINCT plan_name) instead of COUNT(*) would miss users who churned and resubscribed to the same plan.");

  addQ('Suppliers Sharing the Same Country', 'Medium', 'Duplicates & Data Cleansing', 'logistics_supply',
    'Find supplier countries that host more than 1 vendor partner.',
    ['country', 'supplier_count'], false,
    'SELECT country, COUNT(*) AS supplier_count FROM suppliers GROUP BY country HAVING COUNT(*) > 1;',
    'SELECT country, COUNT(*) AS supplier_count FROM suppliers GROUP BY country HAVING COUNT(*) > 1;',
    "Group suppliers by country and filter for countries hosting more than one vendor.",
    "Grouping suppliers by country and filtering with HAVING COUNT(*) > 1 finds countries containing multiple vendor partners, highlighting geographic concentration. Be sure to put COUNT(*) > 1 in HAVING rather than WHERE, and avoid adding supplier_name to SELECT because each group collapses multiple supplier rows into one summary row.");

  addQ('Shipments Routed to Same Destination City', 'Medium', 'Duplicates & Data Cleansing', 'logistics_supply',
    'Find destination cities that have received multiple shipments.',
    ['destination_city', 'shipment_count'], false,
    'SELECT destination_city, COUNT(*) AS shipment_count FROM shipments GROUP BY destination_city HAVING COUNT(*) > 1;',
    'SELECT destination_city, COUNT(*) AS shipment_count FROM shipments GROUP BY destination_city HAVING COUNT(*) > 1;',
    "Group shipments by destination_city and keep cities with a shipment count above 1.",
    "Applying GROUP BY destination_city with HAVING COUNT(*) > 1 counts deliveries per destination city and returns hubs that received multiple shipments. Notice that this counts all shipments regardless of delivery status; adding WHERE status = 'Delivered' before GROUP BY would be the right adjustment if only completed deliveries were requested.");

  // ==========================================
  // TOPIC 18: Business Analytics (18)
  // ==========================================
  addQ('Department Budget Utilization Ratio', 'Hard', 'Business Analytics', 'company_hr',
    'Calculate the percentage of each department budget consumed by active employee payroll, rounded to 2 decimal places as budget_used_pct. Return dept_name and budget_used_pct.',
    ['dept_name', 'budget_used_pct'], false,
    "SELECT d.dept_name, ROUND((SUM(e.salary) / d.budget) * 100, 2) AS budget_used_pct FROM departments d JOIN employees e ON d.dept_id = e.dept_id WHERE e.status = 'Active' GROUP BY d.dept_id, d.dept_name, d.budget;",
    "SELECT d.dept_name, ROUND((SUM(e.salary) / d.budget) * 100, 2) AS budget_used_pct FROM departments d JOIN employees e ON d.dept_id = e.dept_id WHERE e.status = 'Active' GROUP BY d.dept_id, d.dept_name, d.budget;",
    "Join departments with active employees, group by department, and express total payroll as a percentage of d.budget.",
    "Joining departments to employees filtered by status = 'Active' lets SUM(e.salary) compute active payroll per department before dividing by d.budget and multiplying by 100. Grouping by d.dept_id, d.dept_name, and d.budget keeps the non-aggregated budget column valid in GROUP BY while ROUND(..., 2) formats the percentage. Watch out for filtering status in the wrong place if you switch to a LEFT JOIN, or dividing integers without floating-point arithmetic in other columns.");

  addQ('Employee Bonus Percentage of Base Salary', 'Medium', 'Business Analytics', 'company_hr',
    'For salaries in effective_year 2023 with a non-null bonus, calculate bonus as a percentage of base amount rounded to 2 decimal places as bonus_pct. Return emp_id and bonus_pct.',
    ['emp_id', 'bonus_pct'], false,
    'SELECT emp_id, ROUND((bonus / amount) * 100, 2) AS bonus_pct FROM salaries WHERE effective_year = 2023 AND bonus IS NOT NULL;',
    'SELECT emp_id, ROUND((bonus / amount) * 100, 2) AS bonus_pct FROM salaries WHERE effective_year = 2023 AND bonus IS NOT NULL;',
    "Filter salaries for effective_year 2023 and non-null bonus, then divide bonus by amount, scale by 100, and round.",
    "Filtering WHERE effective_year = 2023 AND bonus IS NOT NULL restricts the calculation to 2023 compensation records with recorded bonuses before computing ROUND((bonus / amount) * 100, 2). Testing bonus IS NOT NULL (instead of != NULL) prevents NULL propagation from turning missing bonuses into NULL percentages. Because bonus and amount are REAL or scaled nicely here, dividing bonus by amount keeps fractional precision—in integer schemas, multiply by 100.0 first to avoid integer truncation.");

  addQ('Average Order Value (AOV)', 'Medium', 'Business Analytics', 'ecommerce',
    'Calculate the Average Order Value (total revenue divided by order count) across Completed orders, rounded to 2 decimal places as aov.',
    ['aov'], false,
    "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS aov FROM orders WHERE status = 'Completed';",
    "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS aov FROM orders WHERE status = 'Completed';",
    "Filter orders to Completed status, then divide total revenue by order count and round to 2 decimal places.",
    "Filtering WHERE status = 'Completed' restricts revenue and order counts strictly to settled sales before ROUND(SUM(total_amount) / COUNT(*), 2) computes Average Order Value. Using AVG(total_amount) directly yields the same result as SUM(total_amount) / COUNT(*) when total_amount has no NULLs, whereas SUM() / COUNT(*) handles nullable totals explicitly if combined with COUNT(*). Omitting the Completed filter inflates or skews AOV with cancelled orders.");

  addQ('Customer Lifetime Value (LTV) Top Customers', 'Hard', 'Business Analytics', 'ecommerce',
    'Calculate Customer Lifetime Value (total spent on completed orders) for each customer, ordered by ltv descending.',
    ['customer_id', 'customer_name', 'ltv'], true,
    "SELECT c.customer_id, (c.first_name || ' ' || c.last_name) AS customer_name, SUM(o.total_amount) AS ltv FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'Completed' GROUP BY c.customer_id, customer_name ORDER BY ltv DESC;",
    "SELECT c.customer_id, (c.first_name || ' ' || c.last_name) AS customer_name, SUM(o.total_amount) AS ltv FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'Completed' GROUP BY c.customer_id, customer_name ORDER BY ltv DESC;",
    "Join customers to completed orders, aggregate total_amount per customer, and sort highest first.",
    "Joining customers and orders on customer_id with a WHERE filter for 'Completed' orders ensures cancelled or pending orders do not inflate Customer Lifetime Value. Grouping by customer_id and concatenating first_name and last_name aggregates SUM(o.total_amount) into ltv, sorted descending. A common pitfall is summing across all order statuses, or using a LEFT JOIN and then filtering o.status in WHERE without handling NULLs if zero-spend customers were also expected.");

  addQ('Product Profit Margin Percentage', 'Medium', 'Business Analytics', 'ecommerce',
    'For each active product, calculate the gross profit margin percentage ((price minus cost) divided by price, times 100) rounded to 2 decimal places as margin_pct. Return name and margin_pct.',
    ['name', 'margin_pct'], false,
    'SELECT name, ROUND(((price - cost) / price) * 100, 2) AS margin_pct FROM products WHERE is_active = 1;',
    'SELECT name, ROUND(((price - cost) / price) * 100, 2) AS margin_pct FROM products WHERE is_active = 1;',
    "Filter active products, subtract cost from price, divide by price, multiply by 100, and round to 2 decimals.",
    "Filtering WHERE is_active = 1 focuses margin analysis on active products while ROUND(((price - cost) / price) * 100, 2) expresses gross profit as a percentage of selling price. Pay close attention to the denominator: gross margin divides by price, whereas markup divides by cost—swapping the denominator is a very common finance-SQL mistake. Wrapping (price - cost) in parentheses guarantees subtraction runs before division.");

  addQ('Order Cancellation Rate Percentage', 'Hard', 'Business Analytics', 'ecommerce',
    "Calculate the percentage of all orders with status 'Cancelled', rounded to 2 decimal places as cancellation_rate.",
    ['cancellation_rate'], false,
    "SELECT ROUND((SUM(CASE WHEN status = 'Cancelled' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS cancellation_rate FROM orders;",
    "SELECT ROUND((SUM(CASE WHEN status = 'Cancelled' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS cancellation_rate FROM orders;",
    "Use conditional summation over floating-point values divided by total row count to compute the percentage.",
    "Conditional aggregation inside SUM(CASE WHEN status = 'Cancelled' THEN 1.0 ELSE 0.0 END) counts cancelled orders as a floating-point value, which is divided by COUNT(*) and multiplied by 100 to get cancellation_rate. Using 1.0 instead of integer 1 avoids SQLite integer division truncating the ratio to 0 before multiplying by 100. An alternative is AVG(CASE WHEN status = 'Cancelled' THEN 100.0 ELSE 0.0 END), which yields the same percentage concisely.");

  addQ('Computer Science Faculty and Student Counts', 'Medium', 'Business Analytics', 'university',
    'Calculate the total professor headcount in department 1 (prof_count) and total Computer Science students (student_count) in a single row.',
    ['prof_count', 'student_count'], false,
    "SELECT (SELECT COUNT(*) FROM professors WHERE dept_id = 1) AS prof_count, (SELECT COUNT(*) FROM students WHERE major = 'Computer Science') AS student_count;",
    "SELECT (SELECT COUNT(*) FROM professors WHERE dept_id = 1) AS prof_count, (SELECT COUNT(*) FROM students WHERE major = 'Computer Science') AS student_count;",
    "Select two independent scalar subqueries side by side without joining professors and students.",
    "Because professors and students share no direct relationship key, placing two independent scalar subqueries in the SELECT list computes prof_count (from professors in dept_id 1) and student_count (Computer Science students) in a single one-row output. Joining those unrelated tables would create a Cartesian product and inflate both counts wildly. Remember to alias each scalar subquery cleanly to match the required output columns.");

  addQ('Fraud Incident Rate Percentage', 'Hard', 'Business Analytics', 'fintech_banking',
    'Calculate the percentage of all transactions flagged as fraudulent (is_fraud = 1), rounded to 2 decimal places as fraud_rate_pct.',
    ['fraud_rate_pct'], false,
    'SELECT ROUND((SUM(is_fraud) * 100.0) / COUNT(*), 2) AS fraud_rate_pct FROM transactions;',
    'SELECT ROUND((SUM(is_fraud) * 100.0) / COUNT(*), 2) AS fraud_rate_pct FROM transactions;',
    "Sum the binary is_fraud column as a float, divide by total transactions, and scale to a percentage.",
    "Because is_fraud is stored as 0 or 1, SUM(is_fraud) * 100.0 counts fraudulent transactions as a floating-point numerator before dividing by COUNT(*) and rounding to 2 decimal places. Multiplying by 100.0 before dividing prevents SQLite integer truncation that would otherwise produce 0 for small fraud rates. Alternatively, AVG(is_fraud) * 100.0 produces the same ratio when no NULL flags exist.");

  addQ('Debit vs Credit Transaction Volume', 'Hard', 'Business Analytics', 'fintech_banking',
    'Calculate total Debit transaction volume as debit_vol and total Credit transaction volume as credit_vol in a single summary row.',
    ['debit_vol', 'credit_vol'], false,
    "SELECT SUM(CASE WHEN txn_type = 'Debit' THEN amount ELSE 0 END) AS debit_vol, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE 0 END) AS credit_vol FROM transactions;",
    "SELECT SUM(CASE WHEN txn_type = 'Debit' THEN amount ELSE 0 END) AS debit_vol, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE 0 END) AS credit_vol FROM transactions;",
    "Compute both totals in one pass using two conditional SUM(CASE...) expressions for Debit and Credit.",
    "Two conditional SUM(CASE WHEN txn_type = ... THEN amount ELSE 0 END) expressions pivot Debit and Credit totals into separate columns within a single table scan. Returning 0 in the ELSE branch avoids NULL propagation if one transaction type happens to be absent. A common mistake is filtering WHERE txn_type = 'Debit', which prevents computing credit_vol in the same row; two scalar subqueries work as an alternative at twice the scan cost.");

  addQ('Film ROI Return on Investment Percentage', 'Medium', 'Business Analytics', 'cinema_streaming',
    'Calculate the net return on investment percentage for each movie ((box_office_millions minus budget_millions) over budget_millions, times 100), rounded to 2 decimal places as net_roi_pct. Return title and net_roi_pct.',
    ['title', 'net_roi_pct'], false,
    'SELECT title, ROUND(((box_office_millions - budget_millions) / budget_millions) * 100, 2) AS net_roi_pct FROM movies;',
    'SELECT title, ROUND(((box_office_millions - budget_millions) / budget_millions) * 100, 2) AS net_roi_pct FROM movies;',
    "Subtract budget_millions from box_office_millions, divide by budget_millions, multiply by 100, and round to 2 decimal places.",
    "Subtracting budget_millions from box_office_millions yields net theatrical profit, which is divided by budget_millions and multiplied by 100 inside ROUND(..., 2) to produce net_roi_pct. Be careful not to omit the subtraction of budget_millions—dividing box_office_millions directly by budget gives a revenue multiple rather than net ROI percentage. Wrapping the numerator in parentheses prevents operator precedence from dividing before subtracting.");

  addQ('Average Rating per Genre', 'Medium', 'Business Analytics', 'cinema_streaming',
    'Join genres, movies, and ratings to compute the average rating score per genre_name, rounded to 2 decimal places as avg_genre_rating.',
    ['genre_name', 'avg_genre_rating'], false,
    'SELECT g.genre_name, ROUND(AVG(r.score), 2) AS avg_genre_rating FROM genres g JOIN movies m ON g.genre_id = m.genre_id JOIN ratings r ON m.movie_id = r.movie_id GROUP BY g.genre_name;',
    'SELECT g.genre_name, ROUND(AVG(r.score), 2) AS avg_genre_rating FROM genres g JOIN movies m ON g.genre_id = m.genre_id JOIN ratings r ON m.movie_id = r.movie_id GROUP BY g.genre_name;',
    "Join genres to movies and movies to ratings, then group by genre_name and round the average score.",
    "Joining genres -> movies -> ratings connects each user review score to its genre_name so GROUP BY g.genre_name and ROUND(AVG(r.score), 2) compute each genre's mean audience rating. Be aware that INNER JOIN excludes genres without rated movies and weights each genre by total rating count rather than averaging per movie first. Using LEFT JOIN with COALESCE would be the alternative if unrated genres needed to appear.");

  addQ('Book Loan Counts Across Catalog', 'Medium', 'Business Analytics', 'library_system',
    'For every book in the catalog (including books never borrowed), count how many times it has been loaned as times_borrowed. Return title and times_borrowed.',
    ['title', 'times_borrowed'], false,
    'SELECT b.title, COUNT(bl.loan_id) AS times_borrowed FROM books b LEFT JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY b.book_id, b.title;',
    'SELECT b.title, COUNT(bl.loan_id) AS times_borrowed FROM books b LEFT JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY b.book_id, b.title;',
    "Left join books to book_loans and count the loan primary key rather than all rows per book.",
    "A LEFT JOIN from books to book_loans preserves titles with zero borrowing history, while COUNT(bl.loan_id) skips NULL-padded unmatched rows so never-borrowed books accurately show 0 instead of 1. Grouping by both b.book_id and b.title prevents merging distinct editions or titles that share the same name. Counting COUNT(*) or switching to INNER JOIN are the two most frequent mistakes on zero-count rollup queries.");

  addQ('SaaS Subscription Churn Rate Percentage', 'Hard', 'Business Analytics', 'saas_analytics',
    "Calculate the percentage of all subscriptions with status 'churned', rounded to 2 decimal places as churn_rate_pct.",
    ['churn_rate_pct'], false,
    "SELECT ROUND((SUM(CASE WHEN status = 'churned' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS churn_rate_pct FROM subscriptions;",
    "SELECT ROUND((SUM(CASE WHEN status = 'churned' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS churn_rate_pct FROM subscriptions;",
    "Count churned subscriptions conditionally as a float, divide by total subscriptions, and multiply by 100.",
    "This query uses conditional aggregation with CASE WHEN status = 'churned' THEN 1.0 ELSE 0.0 END inside SUM() divided by COUNT(*) to calculate the share of churned subscriptions across the table. Using float literals (1.0 and 0.0) prevents integer division from zeroing out fractional rates in SQLite before ROUND(..., 2) runs. Alternatively, a filtered subquery numerator works, though a single-pass conditional SUM or AVG(CASE...) is cleaner and faster.");

  addQ('Average Revenue per User (ARPU)', 'Hard', 'Business Analytics', 'saas_analytics',
    'Calculate Average Revenue Per User (total monthly_price from active subscriptions divided by distinct total registered users), rounded to 2 decimal places as arpu.',
    ['arpu'], false,
    "SELECT ROUND(SUM(monthly_price) / (SELECT COUNT(DISTINCT user_id) FROM users), 2) AS arpu FROM subscriptions WHERE status = 'active';",
    "SELECT ROUND(SUM(monthly_price) / (SELECT COUNT(DISTINCT user_id) FROM users), 2) AS arpu FROM subscriptions WHERE status = 'active';",
    "Sum monthly_price for active subscriptions in the main query and divide by the total distinct user count from a scalar subquery.",
    "Filtering subscriptions to status = 'active' computes total active recurring revenue via SUM(monthly_price), while a scalar subquery counts all distinct registered user_id values from users as the denominator. Putting the denominator in a scalar subquery is crucial because counting users solely from active subscriptions would omit free or churned users and overstate ARPU. Alternatively, you could LEFT JOIN users to active subscriptions and divide SUM(monthly_price) by COUNT(DISTINCT u.user_id).");

  addQ('Acquisition Leads and Paying Users by Channel', 'Hard', 'Business Analytics', 'saas_analytics',
    'For each utm_source, calculate distinct total_leads and distinct paying_users (users with an active subscription where monthly_price > 0).',
    ['utm_source', 'total_leads', 'paying_users'], false,
    "SELECT u.utm_source, COUNT(DISTINCT u.user_id) AS total_leads, COUNT(DISTINCT s.user_id) AS paying_users FROM users u LEFT JOIN subscriptions s ON u.user_id = s.user_id AND s.status = 'active' AND s.monthly_price > 0 GROUP BY u.utm_source;",
    "SELECT u.utm_source, COUNT(DISTINCT u.user_id) AS total_leads, COUNT(DISTINCT s.user_id) AS paying_users FROM users u LEFT JOIN subscriptions s ON u.user_id = s.user_id AND s.status = 'active' AND s.monthly_price > 0 GROUP BY u.utm_source;",
    "LEFT JOIN users to subscriptions with active and positive-price filters inside the ON clause so non-paying leads stay counted.",
    "A LEFT JOIN from users to subscriptions preserves every registered lead per utm_source, while placing s.status = 'active' AND s.monthly_price > 0 inside the ON clause limits matched rows strictly to paying subscriptions. Counting DISTINCT u.user_id yields total_leads and counting DISTINCT s.user_id yields paying_users because SQL ignores NULLs from unmatched left-join rows. Moving the subscription filters into WHERE is a common mistake that turns the LEFT JOIN into an INNER JOIN and drops non-converting leads.");

  addQ('Warehouse Capacity Utilization Rate', 'Hard', 'Business Analytics', 'logistics_supply',
    'For warehouse 1, calculate total inventory units stored per square foot of capacity_sqft, rounded to 4 decimal places as units_per_sqft. Return name and units_per_sqft.',
    ['name', 'units_per_sqft'], false,
    'SELECT w.name, ROUND(SUM(i.quantity_on_hand) * 1.0 / w.capacity_sqft, 4) AS units_per_sqft FROM warehouses w JOIN inventory i ON w.warehouse_id = i.warehouse_id WHERE w.warehouse_id = 1 GROUP BY w.warehouse_id, w.name, w.capacity_sqft;',
    'SELECT w.name, ROUND(SUM(i.quantity_on_hand) * 1.0 / w.capacity_sqft, 4) AS units_per_sqft FROM warehouses w JOIN inventory i ON w.warehouse_id = i.warehouse_id WHERE w.warehouse_id = 1 GROUP BY w.warehouse_id, w.name, w.capacity_sqft;',
    "Join warehouse 1 with its inventory rows, convert summed quantity_on_hand to float, and divide by capacity_sqft.",
    "Joining warehouses to inventory on warehouse_id and filtering for warehouse 1 allows SUM(i.quantity_on_hand) to total all units stored there before dividing by w.capacity_sqft. Multiplying the sum by 1.0 forces floating-point division in SQLite so utilization below 1 unit per square foot is not truncated to zero before ROUND(..., 4). Grouping by w.warehouse_id, w.name, and w.capacity_sqft satisfies strict GROUP BY rules without altering the single-warehouse aggregate.");

  addQ('Freight Shipping Cost per Day of Transit', 'Hard', 'Business Analytics', 'logistics_supply',
    'For delivered shipments (where delivery_date is recorded), calculate shipping_cost divided by transit days, rounded to 2 decimal places as cost_per_day. Return shipment_id and cost_per_day.',
    ['shipment_id', 'cost_per_day'], false,
    'SELECT shipment_id, ROUND(shipping_cost / (julianday(delivery_date) - julianday(ship_date)), 2) AS cost_per_day FROM shipments WHERE delivery_date IS NOT NULL;',
    'SELECT shipment_id, ROUND(shipping_cost / (julianday(delivery_date) - julianday(ship_date)), 2) AS cost_per_day FROM shipments WHERE delivery_date IS NOT NULL;',
    "Filter for delivered shipments with a non-null delivery_date, then divide shipping_cost by elapsed days using julianday().",
    "Filtering WHERE delivery_date IS NOT NULL isolates completed shipments, and subtracting julianday(ship_date) from julianday(delivery_date) computes exact transit duration in days as a floating-point number. Dividing shipping_cost by that difference and rounding to 2 decimal places yields cost_per_day per shipment. A common pitfall is subtracting date strings directly in SQLite, which truncates dates to integer years rather than measuring elapsed days.");

  addQ('Inventory Reorder Urgency Score', 'Medium', 'Business Analytics', 'logistics_supply',
    'Calculate each inventory item\'s stock safety ratio (quantity_on_hand divided by reorder_level) rounded to 2 decimal places as stock_ratio. Return item_name and stock_ratio.',
    ['item_name', 'stock_ratio'], false,
    'SELECT item_name, ROUND((quantity_on_hand * 1.0 / reorder_level), 2) AS stock_ratio FROM inventory;',
    'SELECT item_name, ROUND((quantity_on_hand * 1.0 / reorder_level), 2) AS stock_ratio FROM inventory;',
    "Convert quantity_on_hand to floating point before dividing by reorder_level and rounding to 2 decimals.",
    "Multiplying quantity_on_hand by 1.0 before dividing by reorder_level forces floating-point division in SQLite so ROUND(..., 2) returns exact ratios (such as 0.75 or 1.40) instead of truncating integers to 0 or 1. Integer truncation without * 1.0 (or CAST(... AS REAL)) is one of the easiest mistakes to miss in SQLite when both columns are INTEGERs. Ratios below 1.0 immediately reveal SKUs below their reorder threshold.");

  // ==========================================
  // TOPIC 19: Interview Challenges (18)
  // ==========================================
  addQ('Second Highest Salary', 'Hard', 'Interview Challenges', 'company_hr',
    'Find the second highest distinct salary across all employees. Return salary as SecondHighestSalary.',
    ['SecondHighestSalary'], false,
    'SELECT MAX(salary) AS SecondHighestSalary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);',
    'SELECT MAX(salary) AS SecondHighestSalary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);',
    "Exclude the global maximum salary using a subquery before taking the maximum of the remaining salaries.",
    "The inner subquery finds the highest salary in the employees table, and the outer MAX(salary) returns the largest salary strictly below that ceiling, naturally deduplicating ties at the top. Unlike LIMIT 1 OFFSET 1 on DISTINCT salaries, wrapping the outer comparison in MAX() guarantees a single row with NULL when fewer than two distinct salaries exist. You can also solve this with DENSE_RANK() OVER (ORDER BY salary DESC) wrapped in an aggregate to preserve NULL behavior on single-salary datasets.");

  addQ('Employees Earning More Than Their Manager', 'Hard', 'Interview Challenges', 'company_hr',
    'Find employees who earn strictly more than their direct manager. Return employee first_name as Employee.',
    ['Employee'], false,
    'SELECT e.first_name AS Employee FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;',
    'SELECT e.first_name AS Employee FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;',
    "Self-join the employees table by matching each employee's manager_id to their manager's emp_id, then compare salaries.",
    "A self-join pairs each employee row (aliased e) with their direct manager row (aliased m) via e.manager_id = m.emp_id, bringing both salaries onto the same joined row for comparison. Filtering WHERE e.salary > m.salary keeps only employees earning strictly more than their manager. A common mistake is reversing the join condition (e.emp_id = m.manager_id), which selects managers earning less than subordinates, or forgetting that top executives with NULL manager_id are automatically excluded by an inner join.");

  addQ('Department Top Three Salaries', 'Hard', 'Interview Challenges', 'company_hr',
    'Find the employees who earn one of the top 3 unique salaries in each department. Return dept_id, first_name, and salary.',
    ['dept_id', 'first_name', 'salary'], false,
    'WITH RankedSalaries AS (SELECT dept_id, first_name, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees) SELECT dept_id, first_name, salary FROM RankedSalaries WHERE rnk <= 3;',
    'WITH RankedSalaries AS (SELECT dept_id, first_name, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees) SELECT dept_id, first_name, salary FROM RankedSalaries WHERE rnk <= 3;',
    "Rank distinct salaries per department without gaps using a window function in a CTE, then keep ranks up to 3.",
    "Using DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) inside a CTE assigns gapless rankings to unique salary tiers within each department, so tied earners share the same rank without skipping subsequent salary levels. Filtering the outer query for rnk <= 3 keeps every employee in the top three salary tiers per department. Using ROW_NUMBER() or RANK() instead of DENSE_RANK() is a common mistake that drops tied earners or skips the third distinct salary tier.");

  addQ('Canonical Customer IDs by Email', 'Hard', 'Interview Challenges', 'ecommerce',
    'Select the minimum customer_id for each distinct email address to identify canonical records.',
    ['customer_id', 'email'], false,
    'SELECT MIN(customer_id) AS customer_id, email FROM customers GROUP BY email;',
    'SELECT MIN(customer_id) AS customer_id, email FROM customers GROUP BY email;',
    "Group customer rows by email address and pick the lowest customer_id in each group.",
    "Grouping the customers table by email collapses duplicate registrations so MIN(customer_id) identifies the earliest canonical record for each address. This aggregation pattern is widely used before issuing a DELETE or deduplication view on user accounts. A common mistake is grouping by both customer_id and email, which leaves duplicates unmerged; alternatively, ROW_NUMBER() OVER (PARTITION BY email ORDER BY customer_id) can also flag non-canonical rows when extra columns must be inspected.");

  addQ('Nth Highest Salary without LIMIT', 'Hard', 'Interview Challenges', 'company_hr',
    'Find the 3rd highest distinct salary without using LIMIT or OFFSET in the filter logic (find a salary where exactly 2 distinct salaries are strictly greater).',
    ['salary'], false,
    'SELECT e1.salary FROM employees e1 WHERE 2 = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary) LIMIT 1;',
    'SELECT e1.salary FROM employees e1 WHERE 2 = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary) LIMIT 1;',
    "Compare each employee salary against a correlated subquery that counts how many distinct salaries are strictly higher.",
    "This query uses a correlated subquery in the WHERE clause to count how many distinct salaries in employees exceed the outer row's salary, matching rows where that count equals 2 (meaning it is the 3rd highest distinct value). Adding LIMIT 1 ensures only one row is returned if multiple employees tie for that salary tier. A common pitfall is omitting DISTINCT inside the inner COUNT(), which counts tied employees separately and shifts ranks; in modern SQLite, DENSE_RANK() in a CTE achieves the same result in a single scan.");

  addQ('Consecutive Transactions Within 3 Days', 'Hard', 'Interview Challenges', 'fintech_banking',
    'Find transactions where the same account made another transaction within 3 days of its immediately preceding transaction. Return txn_id and account_id.',
    ['txn_id', 'account_id'], false,
    'WITH TxnDiffs AS (SELECT txn_id, account_id, txn_date, LAG(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_date FROM transactions) SELECT txn_id, account_id FROM TxnDiffs WHERE prev_date IS NOT NULL AND (julianday(txn_date) - julianday(prev_date)) <= 3.0;',
    'WITH TxnDiffs AS (SELECT txn_id, account_id, txn_date, LAG(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_date FROM transactions) SELECT txn_id, account_id FROM TxnDiffs WHERE prev_date IS NOT NULL AND (julianday(txn_date) - julianday(prev_date)) <= 3.0;',
    "Pull each account's previous transaction date with a window offset function, then filter by date difference in days.",
    "First, a CTE computes LAG(txn_date) partitioned by account_id and ordered by txn_date to pair each transaction with the same account's immediately preceding timestamp. In the outer query, julianday() date arithmetic filters for consecutive transactions occurring within 3.0 days of each other while excluding the initial NULL lag row. Watch out for omitting PARTITION BY account_id, which falsely compares timestamps across different accounts, or subtracting date strings directly instead of converting with julianday().");

  addQ('Customers Ordering Multiple Computer Products', 'Hard', 'Interview Challenges', 'ecommerce',
    'Find customers who have ordered at least 2 distinct products in category 2 (Computers).',
    ['customer_id'], false,
    'SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2 GROUP BY o.customer_id HAVING COUNT(DISTINCT p.product_id) >= 2;',
    'SELECT o.customer_id FROM orders o JOIN order_items oi ON o.order_id = oi.order_id JOIN products p ON oi.product_id = p.product_id WHERE p.category_id = 2 GROUP BY o.customer_id HAVING COUNT(DISTINCT p.product_id) >= 2;',
    "Join orders, order_items, and products, restrict to category 2, and filter customers by distinct product count.",
    "Joining orders to order_items and products links each customer to the product categories they purchased, and filtering WHERE p.category_id = 2 scopes the count to Computers. Grouping by o.customer_id with HAVING COUNT(DISTINCT p.product_id) >= 2 checks relational division breadth across distinct items rather than raw line-item rows. A common mistake is using COUNT(*) instead of COUNT(DISTINCT p.product_id), which mistakenly qualifies a customer who bought the same computer twice.");

  addQ('Students with All A Grades', 'Hard', 'Interview Challenges', 'university',
    "Find student IDs who have enrollments and received 'A' on every single one of their enrollments.",
    ['student_id'], false,
    "SELECT student_id FROM enrollments GROUP BY student_id HAVING COUNT(*) = SUM(CASE WHEN letter_grade = 'A' THEN 1 ELSE 0 END);",
    "SELECT student_id FROM enrollments GROUP BY student_id HAVING COUNT(*) = SUM(CASE WHEN letter_grade = 'A' THEN 1 ELSE 0 END);",
    "Group enrollments by student_id and verify that total enrollments equal the count of A grades.",
    "Grouping the enrollments table by student_id lets HAVING COUNT(*) = SUM(CASE WHEN letter_grade = 'A' THEN 1 ELSE 0 END) confirm that every single enrollment for that student earned an A. Because GROUP BY only outputs students present in enrollments, students with zero enrollments are naturally excluded. A common error is filtering WHERE letter_grade = 'A' before grouping, which drops failing grades and falsely includes students who have only one A alongside lower grades; using NOT EXISTS for non-A grades is a clean alternative.");

  addQ('Courses with Multiple CS Student Enrollments', 'Hard', 'Interview Challenges', 'university',
    'Find course IDs that have at least 2 enrollments from students whose major is Computer Science.',
    ['course_id'], false,
    "SELECT e.course_id FROM enrollments e JOIN students s ON e.student_id = s.student_id WHERE s.major = 'Computer Science' GROUP BY e.course_id HAVING COUNT(DISTINCT s.student_id) >= 2;",
    "SELECT e.course_id FROM enrollments e JOIN students s ON e.student_id = s.student_id WHERE s.major = 'Computer Science' GROUP BY e.course_id HAVING COUNT(DISTINCT s.student_id) >= 2;",
    "Join enrollments with Computer Science students, group by course_id, and filter on distinct student count.",
    "Joining enrollments to students and filtering WHERE s.major = 'Computer Science' isolates enrollments belonging to CS majors before grouping by course_id. Applying HAVING COUNT(DISTINCT s.student_id) >= 2 ensures at least two separate CS students took each returned course. Forgetting DISTINCT inside COUNT() is a common mistake if a student retook a course across terms, while filtering HAVING after grouping without WHERE would mix in non-CS enrollments.");

  addQ('Exchange Seats Puzzle', 'Hard', 'Interview Challenges', 'university',
    'Swap adjacent student IDs: pair each odd student_id with student_id + 1 and each even student_id with student_id - 1. Return original student_id as id and the swapped value as student_id, ordered by id.',
    ['id', 'student_id'], false,
    'SELECT student_id AS id, CASE WHEN student_id % 2 = 1 THEN student_id + 1 ELSE student_id - 1 END AS student_id FROM students ORDER BY id;',
    'SELECT student_id AS id, CASE WHEN student_id % 2 = 1 THEN student_id + 1 ELSE student_id - 1 END AS student_id FROM students ORDER BY id;',
    "Use a CASE expression with modulo parity on student_id to increment odd IDs and decrement even IDs.",
    "Using modulo parity (student_id % 2 = 1) inside a CASE expression separates odd and even IDs, shifting odd student_id values up by 1 and even values down by 1 while keeping the original student_id aliased as id. Ordering by id preserves the original sequence for clear side-by-side inspection. Note that in datasets where the maximum odd ID has no even partner, swapping requires an extra COALESCE or window LEAD check, whereas this schema assumes paired IDs.");

  addQ('Bank Account Median Balance Approximator', 'Hard', 'Interview Challenges', 'fintech_banking',
    'Find the median account balance (at position (total_count + 1) / 2 when sorted by balance ascending). Return balance.',
    ['balance'], false,
    'WITH NumberedAccounts AS (SELECT balance, ROW_NUMBER() OVER (ORDER BY balance) AS rn, COUNT(*) OVER () AS total_count FROM accounts) SELECT balance FROM NumberedAccounts WHERE rn = (total_count + 1) / 2;',
    'WITH NumberedAccounts AS (SELECT balance, ROW_NUMBER() OVER (ORDER BY balance) AS rn, COUNT(*) OVER () AS total_count FROM accounts) SELECT balance FROM NumberedAccounts WHERE rn = (total_count + 1) / 2;',
    "Combine row numbering and total row count window functions in a CTE, then select the middle position.",
    "Inside a CTE, ROW_NUMBER() OVER (ORDER BY balance) assigns sorted positions while COUNT(*) OVER () attaches the table's total row count to every row without collapsing rows via GROUP BY. The outer query then selects the row at position (total_count + 1) / 2 using integer division to pinpoint the median balance. A frequent mistake is sorting balances in an outer ORDER BY instead of inside OVER(), or forgetting that SQLite integer division differs from averaging the middle pair on even-sized sets.");

  addQ('Peak Transaction Volume Day', 'Hard', 'Interview Challenges', 'fintech_banking',
    'Find the single calendar day (date portion) with the highest total transaction volume.',
    ['txn_day', 'daily_total'], true,
    'SELECT date(txn_date) AS txn_day, SUM(amount) AS daily_total FROM transactions GROUP BY txn_day ORDER BY daily_total DESC LIMIT 1;',
    'SELECT date(txn_date) AS txn_day, SUM(amount) AS daily_total FROM transactions GROUP BY txn_day ORDER BY daily_total DESC LIMIT 1;',
    "Extract the calendar date from txn_date, sum amounts per day, and return the highest-volume day.",
    "Grouping by SQLite's date(txn_date) function strips timestamps down to calendar dates so SUM(amount) aggregates daily transaction volume cleanly. Sorting by daily_total descending with LIMIT 1 isolates the single highest-volume day. A common mistake is grouping directly on raw txn_date when timestamps include hours and minutes, which fragments a single day into multiple groups; using RANK() in a CTE is a good alternative if tied peak days should all appear.");

  addQ('Actors Appearing in Multiple Movies', 'Hard', 'Interview Challenges', 'cinema_streaming',
    'Find actors who have appeared in more than 1 movie in our catalog.',
    ['actor_name', 'film_count'], false,
    'SELECT a.actor_name, COUNT(mc.movie_id) AS film_count FROM actors a JOIN movie_cast mc ON a.actor_id = mc.actor_id GROUP BY a.actor_id, a.actor_name HAVING COUNT(mc.movie_id) > 1;',
    'SELECT a.actor_name, COUNT(mc.movie_id) AS film_count FROM actors a JOIN movie_cast mc ON a.actor_id = mc.actor_id GROUP BY a.actor_id, a.actor_name HAVING COUNT(mc.movie_id) > 1;',
    "Join actors with movie_cast, group by actor, and filter for actors appearing in more than one film.",
    "Joining actors to movie_cast on actor_id connects actor names to each film credit, and grouping by a.actor_id and a.actor_name enables HAVING COUNT(mc.movie_id) > 1 to isolate multi-film actors. Including actor_id in GROUP BY prevents merging two distinct actors who happen to share the same name. A common mistake is placing the count check in WHERE instead of HAVING, or using an EXISTS self-join when a simple grouped HAVING clause is clearer.");

  addQ('Most Borrowed Author by Total Loans', 'Hard', 'Interview Challenges', 'library_system',
    'Find the author whose books have been borrowed the most times across all book loans.',
    ['author_name', 'total_borrows'], true,
    'SELECT a.author_name, COUNT(bl.loan_id) AS total_borrows FROM authors a JOIN books b ON a.author_id = b.author_id JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY a.author_id, a.author_name ORDER BY total_borrows DESC LIMIT 1;',
    'SELECT a.author_name, COUNT(bl.loan_id) AS total_borrows FROM authors a JOIN books b ON a.author_id = b.author_id JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY a.author_id, a.author_name ORDER BY total_borrows DESC LIMIT 1;',
    "Join authors, books, and book_loans, count loans per author, and keep the highest total.",
    "A three-table inner join links authors through books to book_loans so every borrow record is attributed to its author. Grouping by a.author_id and a.author_name aggregates total loans with COUNT(bl.loan_id), and ordering descending with LIMIT 1 selects the most borrowed author. Watch out for joining only authors to books, which measures catalog size instead of borrowing demand, or omitting author_id from GROUP BY if two authors share a name.");

  addQ('Longest Overdue Unreturned Book', 'Hard', 'Interview Challenges', 'library_system',
    'For currently unreturned loans (null return_date), find the book title that has been borrowed the longest (earliest borrow_date).',
    ['title', 'borrow_date'], true,
    'SELECT b.title, bl.borrow_date FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE bl.return_date IS NULL ORDER BY bl.borrow_date ASC LIMIT 1;',
    'SELECT b.title, bl.borrow_date FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE bl.return_date IS NULL ORDER BY bl.borrow_date ASC LIMIT 1;',
    "Filter book_loans for null return dates, join with books to get titles, and sort earliest borrow_date first.",
    "Joining book_loans to books and filtering WHERE bl.return_date IS NULL restricts the search to books that are still checked out. Ordering by bl.borrow_date ascending with LIMIT 1 finds the loan that started earliest and has been overdue the longest. Using = NULL instead of IS NULL is a common SQL trap that always returns zero rows because NULL comparisons evaluate to unknown; alternatively, a MIN(borrow_date) subquery handles tied earliest dates.");

  addQ('Power User Feature Adoption', 'Hard', 'Interview Challenges', 'saas_analytics',
    'Find users who have triggered at least 2 distinct event types (e.g. login AND create_report).',
    ['user_id', 'distinct_events'], false,
    'SELECT user_id, COUNT(DISTINCT event_name) AS distinct_events FROM events GROUP BY user_id HAVING COUNT(DISTINCT event_name) >= 2;',
    'SELECT user_id, COUNT(DISTINCT event_name) AS distinct_events FROM events GROUP BY user_id HAVING COUNT(DISTINCT event_name) >= 2;',
    "Group events by user_id and use HAVING with a distinct count over event_name.",
    "Grouping the events table by user_id lets HAVING COUNT(DISTINCT event_name) >= 2 detect users who performed at least two different actions rather than repeating a single event. Returning COUNT(DISTINCT event_name) as distinct_events confirms each user's feature breadth. A common mistake is using COUNT(*) >= 2, which incorrectly qualifies users who simply triggered login twice.");

  addQ('High Risk Delayed Freight Shipments', 'Hard', 'Interview Challenges', 'logistics_supply',
    "Find shipment carrier and destination_city for shipments marked 'Delayed' with shipping_cost > 300.",
    ['carrier', 'destination_city', 'shipping_cost'], false,
    "SELECT carrier, destination_city, shipping_cost FROM shipments WHERE status = 'Delayed' AND shipping_cost > 300;",
    "SELECT carrier, destination_city, shipping_cost FROM shipments WHERE status = 'Delayed' AND shipping_cost > 300;",
    "Filter the shipments table on both status and shipping_cost threshold.",
    "Applying a compound WHERE predicate combines an exact status match and a numeric threshold filter on shipping_cost to isolate costly delayed shipments. Selecting carrier, destination_city, and shipping_cost directly scans the shipments table without unnecessary joins. A frequent mistake is connecting conditions with OR instead of AND, which leaks on-time high-cost shipments and cheap delayed ones into the risk list.");

  addQ('Supplier Single Point of Failure (SPOF)', 'Hard', 'Interview Challenges', 'logistics_supply',
    'Find suppliers who are the sole supplier for multiple distinct inventory items.',
    ['supplier_name', 'item_count'], false,
    'SELECT s.supplier_name, COUNT(i.inv_id) AS item_count FROM suppliers s JOIN inventory i ON s.supplier_id = i.supplier_id GROUP BY s.supplier_id, s.supplier_name HAVING COUNT(i.inv_id) >= 2;',
    'SELECT s.supplier_name, COUNT(i.inv_id) AS item_count FROM suppliers s JOIN inventory i ON s.supplier_id = i.supplier_id GROUP BY s.supplier_id, s.supplier_name HAVING COUNT(i.inv_id) >= 2;',
    "Join suppliers with inventory, group by supplier, and filter for suppliers linked to at least two items.",
    "Joining suppliers to inventory on supplier_id aggregates stocked items per vendor, and HAVING COUNT(i.inv_id) >= 2 highlights suppliers responsible for multiple inventory items. Grouping by both s.supplier_id and s.supplier_name avoids collapsing distinct suppliers with identical names. Using WHERE COUNT(...) instead of HAVING is a common syntax error because aggregate counts are only known after grouping.");
};
