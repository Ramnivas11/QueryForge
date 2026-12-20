import { Question } from '../../types/sql';

export const extendedInterviewQuestions: Question[] = [
  // =========================================================================
  // 1. CORPORATE HR & WORKFORCE ANALYTICS (company_hr) — q-333 to q-337
  // =========================================================================
  {
    id: 'q-333',
    title: 'Department Top 2 Unique Salaries (DENSE_RANK)',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'company_hr',
    scenario:
      'People Analytics is auditing executive compensation compression across business units. Management wants to identify employees who earn one of the top 2 highest unique salaries within their respective department.',
    description:
      'Write a query returning dept_name, first_name, last_name, salary, and salary_rank for active employees earning one of the top 2 unique salaries in their department (assigning identical ranks to ties without skipping rank numbers). Order by dept_name ascending, salary_rank ascending, and last_name ascending.',
    requiredColumns: [
      'dept_name',
      'first_name',
      'last_name',
      'salary',
      'salary_rank',
    ],
    orderMatters: true,
    starterQuery: `-- Corporate HR SQL: Department Top 2 Unique Salaries\nWITH RankedSalaries AS (\n  SELECT\n    d.dept_name, e.first_name, e.last_name, e.salary\n    -- TODO: Compute salary_rank per department\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.dept_id\n  WHERE e.status = 'Active'\n)\nSELECT * FROM RankedSalaries;`,
    solutionQuery: `WITH RankedSalaries AS (
  SELECT
    d.dept_name,
    e.first_name,
    e.last_name,
    e.salary,
    DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS salary_rank
  FROM employees e
  JOIN departments d ON e.dept_id = d.dept_id
  WHERE e.status = 'Active'
)
SELECT dept_name, first_name, last_name, salary, salary_rank
FROM RankedSalaries
WHERE salary_rank <= 2
ORDER BY dept_name ASC, salary_rank ASC, last_name ASC;`,
    hint: "Join active employees with departments, apply a gapless window ranking function per department, and filter to the top two ranks.",
    explanation:
      "This query joins employees and departments filtered to active staff, then applies DENSE_RANK() partitioned by e.dept_id and ordered by e.salary descending inside a CTE so tied earners share a rank without gaps. Filtering the outer query for salary_rank <= 2 returns every active employee in each department's top two unique salary tiers. Using ROW_NUMBER() instead of DENSE_RANK() would drop tied earners, and filtering on e.status after ranking in the outer query would alter the department tiers.",
    constraints: [
      'Only include employees where status = \'Active\'.',
      'Use DENSE_RANK() so tied salaries share a rank without skipping subsequent rank numbers.',
      'Order output by dept_name ASC, salary_rank ASC, last_name ASC.',
    ],
  },
  {
    id: 'q-334',
    title: 'Year-over-Year Total Compensation Growth (LAG)',
    difficulty: 'Hard',
    topic: 'Window Offsets (LEAD/LAG)',
    databaseId: 'company_hr',
    scenario:
      'Total Rewards wants to measure annual total compensation (base amount + bonus) trajectory for each employee across consecutive tax years recorded in the salaries ledger.',
    description:
      'For each record in salaries, compute total_comp (base amount plus bonus, treating null bonus as 0), the prior year\'s total compensation for the same emp_id ordered by effective_year ascending as prev_total_comp, and yoy_growth_pct rounded to 2 decimal places. Only return rows where prev_total_comp exists. Order by yoy_growth_pct descending and emp_id ascending.',
    requiredColumns: [
      'emp_id',
      'effective_year',
      'total_comp',
      'prev_total_comp',
      'yoy_growth_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Compensation Analytics SQL: YoY Total Compensation Growth\nWITH CompLedger AS (\n  SELECT emp_id, effective_year, amount, bonus\n  -- TODO: Compute total_comp and previous year total_comp\n  FROM salaries\n)\nSELECT * FROM CompLedger;`,
    solutionQuery: `WITH CompLedger AS (
  SELECT
    emp_id,
    effective_year,
    (amount + COALESCE(bonus, 0)) AS total_comp,
    LAG(amount + COALESCE(bonus, 0)) OVER (PARTITION BY emp_id ORDER BY effective_year ASC) AS prev_total_comp
  FROM salaries
)
SELECT
  emp_id,
  effective_year,
  total_comp,
  prev_total_comp,
  ROUND((total_comp - prev_total_comp) * 100.0 / prev_total_comp, 2) AS yoy_growth_pct
FROM CompLedger
WHERE prev_total_comp IS NOT NULL
ORDER BY yoy_growth_pct DESC, emp_id ASC;`,
    hint: "Compute total_comp with null-safe bonus handling and use a window offset function partitioned by emp_id to fetch the prior year.",
    explanation:
      "Inside a CTE, COALESCE(bonus, 0) safely adds base amount and nullable bonus into total_comp while LAG() partitioned by emp_id and ordered by effective_year fetches the previous recorded compensation row. The outer query filters out initial rows where prev_total_comp IS NULL and multiplies the difference by 100.0 before dividing so SQLite preserves decimal precision for yoy_growth_pct. Omitting COALESCE() turns any row with a NULL bonus into NULL total_comp, breaking both subtraction and percentage math.",
  },
  {
    id: 'q-335',
    title: 'Department Payroll Share & Headcount Efficiency (CTE)',
    difficulty: 'Medium',
    topic: 'Common Table Expressions',
    databaseId: 'company_hr',
    scenario:
      'Finance and HR leadership need a breakdown of how much of each department’s annual budget is consumed by active employee base salaries.',
    description:
      'Include every department (even those with zero active employees) and calculate active_headcount, dept_payroll (sum of active salaries, defaulting to 0), budget, and budget_utilization_pct (percentage of budget consumed by dept_payroll, rounded to 2 decimal places). Order by budget_utilization_pct descending and dept_name ascending.',
    requiredColumns: [
      'dept_name',
      'active_headcount',
      'dept_payroll',
      'budget',
      'budget_utilization_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Workforce Finance SQL: Department Budget Utilization\nSELECT\n  d.dept_name\n  -- TODO: compute active_headcount, dept_payroll, and budget_utilization_pct\nFROM departments d;`,
    solutionQuery: `SELECT
  d.dept_name,
  COUNT(e.emp_id) AS active_headcount,
  COALESCE(SUM(e.salary), 0) AS dept_payroll,
  d.budget,
  ROUND(COALESCE(SUM(e.salary), 0) * 100.0 / d.budget, 2) AS budget_utilization_pct
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id AND e.status = 'Active'
GROUP BY d.dept_id, d.dept_name, d.budget
ORDER BY budget_utilization_pct DESC, d.dept_name ASC;`,
    hint: "Left join departments to employees with the Active filter inside the ON clause, then wrap summed salaries in COALESCE().",
    explanation:
      "Placing e.status = 'Active' directly inside the LEFT JOIN ON clause filters employees before joining, so departments with zero active staff stay in the result with 0 headcount and 0 dept_payroll via COALESCE(SUM(e.salary), 0). Moving e.status = 'Active' into WHERE is a common error that turns the outer join into an inner join and drops empty departments. Grouping by d.dept_id, d.dept_name, and d.budget keeps budget valid alongside aggregates.",
  },
  {
    id: 'q-336',
    title: 'Employees Earning Above Department Average',
    difficulty: 'Hard',
    topic: 'Interview Challenges',
    databaseId: 'company_hr',
    scenario:
      'Executive compensation analysts want to identify high-performing individual contributors or leads whose base salary exceeds their department’s average salary.',
    description:
      'Find all active employees whose salary is strictly greater than the average salary of active employees in their own department. Return first_name, last_name, dept_id, salary, and dept_avg_salary (rounded to 2 decimal places). Order by salary descending and last_name ascending.',
    requiredColumns: [
      'first_name',
      'last_name',
      'dept_id',
      'salary',
      'dept_avg_salary',
    ],
    orderMatters: true,
    starterQuery: `-- Compensation Benchmark SQL: Above Department Average Earners\nWITH DeptBenchmarks AS (\n  SELECT\n    first_name, last_name, dept_id, salary\n    -- TODO: Compute departmental average salary benchmark\n  FROM employees\n  WHERE status = 'Active'\n)\nSELECT * FROM DeptBenchmarks;`,
    solutionQuery: `WITH DeptBenchmarks AS (
  SELECT
    first_name,
    last_name,
    dept_id,
    salary,
    ROUND(AVG(salary) OVER (PARTITION BY dept_id), 2) AS dept_avg_salary
  FROM employees
  WHERE status = 'Active'
)
SELECT
  first_name,
  last_name,
  dept_id,
  salary,
  dept_avg_salary
FROM DeptBenchmarks
WHERE salary > dept_avg_salary
ORDER BY salary DESC, last_name ASC;`,
    hint: "Compute each department's active average salary via a window function in a CTE, then filter employees earning above it.",
    explanation:
      "Using AVG(salary) OVER (PARTITION BY dept_id) inside a CTE computes each department's active average salary directly alongside every active employee row without collapsing row-level detail. The outer query filters WHERE salary > dept_avg_salary and sorts by salary descending and last_name ascending. Note that rounding dept_avg_salary inside the CTE compares salary against the rounded two-decimal figure; an alternative is joining against a grouped department-average subquery, which produces identical results when active status is filtered first.",
  },
  {
    id: 'q-337',
    title: 'Over-Allocated Cross-Project Engineers',
    difficulty: 'Medium',
    topic: 'GROUP BY & HAVING',
    databaseId: 'company_hr',
    scenario:
      'Engineering resource managers want to spot burnout risk by identifying employees assigned to multiple projects whose total weekly allocated hours exceed 40 hours.',
    description:
      'Join employees and employee_projects to find employees with total hours_allocated > 40 across all assigned projects. Return first_name, last_name, project_count, and total_hours. Order by total_hours descending.',
    requiredColumns: [
      'first_name',
      'last_name',
      'project_count',
      'total_hours',
    ],
    orderMatters: true,
    starterQuery: `-- Resource Planning SQL: Over-Allocated Engineers\nSELECT e.first_name, e.last_name\nFROM employees e\nJOIN employee_projects ep ON e.emp_id = ep.emp_id;`,
    solutionQuery: `SELECT
  e.first_name,
  e.last_name,
  COUNT(ep.project_id) AS project_count,
  SUM(ep.hours_allocated) AS total_hours
FROM employees e
JOIN employee_projects ep ON e.emp_id = ep.emp_id
GROUP BY e.emp_id, e.first_name, e.last_name
HAVING SUM(ep.hours_allocated) > 40
ORDER BY total_hours DESC, e.last_name ASC;`,
    hint: "Join employees with employee_projects, group by employee, and filter summed hours_allocated above 40 in HAVING.",
    explanation:
      "Joining employees to employee_projects on emp_id pairs each staff member with their project hour allocations, and grouping by e.emp_id, e.first_name, and e.last_name aggregates project_count and total_hours. Applying HAVING SUM(ep.hours_allocated) > 40 filters overloaded staff after summation, unlike WHERE which only sees single project rows. Remember to order by total_hours descending and e.last_name ascending.",
  },

  // =========================================================================
  // 2. E-COMMERCE & MARKETPLACE ANALYTICS (ecommerce) — q-338 to q-342
  // =========================================================================
  {
    id: 'q-338',
    title: 'Customer Purchase Cadence & Days Between Orders (LAG)',
    difficulty: 'Hard',
    topic: 'Window Offsets (LEAD/LAG)',
    databaseId: 'ecommerce',
    scenario:
      'Lifecycle Marketing wants to measure repeat purchase velocity by calculating the exact number of elapsed days between consecutive Completed orders for each customer.',
    description:
      'For all Completed orders, find each customer\'s immediately preceding completed order_date as prev_order_date and compute whole elapsed days between them as days_since_prev_order. Return only repeat orders where a previous order exists, ordered by customer_id ascending and order_date ascending.',
    requiredColumns: [
      'customer_id',
      'order_id',
      'order_date',
      'prev_order_date',
      'days_since_prev_order',
    ],
    orderMatters: true,
    starterQuery: `-- E-Commerce Retention SQL: Days Between Repeat Orders\nWITH CompletedOrders AS (\n  SELECT customer_id, order_id, order_date\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT * FROM CompletedOrders;`,
    solutionQuery: `WITH OrderIntervals AS (
  SELECT
    customer_id,
    order_id,
    order_date,
    LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS prev_order_date
  FROM orders
  WHERE status = 'Completed'
)
SELECT
  customer_id,
  order_id,
  order_date,
  prev_order_date,
  CAST(julianday(order_date) - julianday(prev_order_date) AS INTEGER) AS days_since_prev_order
FROM OrderIntervals
WHERE prev_order_date IS NOT NULL
ORDER BY customer_id ASC, order_date ASC;`,
    hint: "Filter to Completed orders, use a window offset function per customer ordered by order_date, and compute day deltas with julianday().",
    explanation:
      "Filtering orders to status = 'Completed' inside a CTE lets LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC) attach each customer's previous completed order date to the current row. The outer query keeps rows where prev_order_date IS NOT NULL and casts the julianday() difference to INTEGER for days_since_prev_order. Applying the status filter after computing LAG() is a common mistake that lets cancelled orders sit in prev_order_date.",
  },
  {
    id: 'q-339',
    title: 'Product Gross Margin & Profit Contribution Rank',
    difficulty: 'Medium',
    topic: 'Window Functions & Ranking',
    databaseId: 'ecommerce',
    scenario:
      'Merchandising analysts need to rank active catalog products by their unit gross margin percentage ((price - cost) / price) within each product category.',
    description:
      'For all active products (is_active = 1), join with categories to return category_name, name as product_name, price, cost, margin_pct (unit gross margin percentage rounded to 2 decimal places), and category_margin_rank (standard competition rank descending by unrounded margin within each category). Order by category_name ascending, category_margin_rank ascending, and product_name ascending.',
    requiredColumns: [
      'category_name',
      'product_name',
      'price',
      'cost',
      'margin_pct',
      'category_margin_rank',
    ],
    orderMatters: true,
    starterQuery: `-- Merchandising SQL: Category Gross Margin Ranking\nSELECT c.category_name, p.name AS product_name\nFROM products p\nJOIN categories c ON p.category_id = c.category_id;`,
    solutionQuery: `SELECT
  c.category_name,
  p.name AS product_name,
  p.price,
  p.cost,
  ROUND((p.price - p.cost) * 100.0 / p.price, 2) AS margin_pct,
  RANK() OVER (
    PARTITION BY p.category_id
    ORDER BY (p.price - p.cost) * 1.0 / p.price DESC
  ) AS category_margin_rank
FROM products p
JOIN categories c ON p.category_id = c.category_id
WHERE p.is_active = 1
ORDER BY c.category_name ASC, category_margin_rank ASC, product_name ASC;`,
    hint: "Join active products with categories, calculate gross margin percentage, and apply a partitioned competition ranking function.",
    explanation:
      "Filtering WHERE p.is_active = 1 after joining products and categories scopes the report to active catalog items, while RANK() OVER (PARTITION BY p.category_id ORDER BY (p.price - p.cost) * 1.0 / p.price DESC) computes within-category competition ranks on unrounded margin. Ordering RANK() by the unrounded expression ensures minor rounding differences do not create artificial ties or invert ranks. Do not use DENSE_RANK() here when standard competition gaps on ties are expected.",
  },
  {
    id: 'q-340',
    title: 'Cumulative Customer Lifetime Spend (Running Total)',
    difficulty: 'Medium',
    topic: 'Window Functions & Ranking',
    databaseId: 'ecommerce',
    scenario:
      'Data Science wants to track how each customer’s cumulative lifetime value (LTV) builds up over each Completed order.',
    description:
      'For all Completed orders, return customer_id, order_id, order_date, total_amount, and running_ltv (each customer\'s cumulative spend ordered chronologically by order_date and order_id ascending). Order by customer_id ascending and order_date ascending.',
    requiredColumns: [
      'customer_id',
      'order_id',
      'order_date',
      'total_amount',
      'running_ltv',
    ],
    orderMatters: true,
    starterQuery: `-- Customer Analytics SQL: Running Customer LTV\nSELECT customer_id, order_id, order_date, total_amount\nFROM orders\nWHERE status = 'Completed';`,
    solutionQuery: `SELECT
  customer_id,
  order_id,
  order_date,
  total_amount,
  SUM(total_amount) OVER (
    PARTITION BY customer_id
    ORDER BY order_date ASC, order_id ASC
  ) AS running_ltv
FROM orders
WHERE status = 'Completed'
ORDER BY customer_id ASC, order_date ASC;`,
    hint: "Filter for Completed orders and use a partitioned cumulative SUM() window ordered by order_date and order_id.",
    explanation:
      "Filtering WHERE status = 'Completed' restricts cumulative spend to fulfilled orders before SUM(total_amount) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) computes each customer's running lifetime value. Partitioning by customer_id resets the running sum for each buyer, and including order_id breaks ties cleanly on same-day orders. Omitting order_id from OVER(ORDER BY ...) causes same-day orders to share identical stepped sums under SQLite's default RANGE frame.",
  },
  {
    id: 'q-341',
    title: 'Verified Buyers vs Unverified Product Reviewers',
    difficulty: 'Hard',
    topic: 'Subqueries & EXISTS',
    databaseId: 'ecommerce',
    scenario:
      'Trust & Safety engineers want to verify whether product reviews were written by customers who actually purchased that specific product in a Completed order.',
    description:
      'For every review in the reviews table, return review_id, customer_id, product_id, rating, and buyer_status (\'Verified Purchase\' if the customer has a Completed order containing that product_id in order_items, otherwise \'Unverified\'). Order by review_id ascending.',
    requiredColumns: [
      'review_id',
      'customer_id',
      'product_id',
      'rating',
      'buyer_status',
    ],
    orderMatters: true,
    starterQuery: `-- Trust & Safety SQL: Verified Purchase Attribution\nSELECT\n  r.review_id,\n  r.customer_id,\n  r.product_id,\n  r.rating\nFROM reviews r;`,
    solutionQuery: `SELECT
  r.review_id,
  r.customer_id,
  r.product_id,
  r.rating,
  CASE
    WHEN EXISTS (
      SELECT 1
      FROM orders o
      JOIN order_items oi ON o.order_id = oi.order_id
      WHERE o.customer_id = r.customer_id
        AND oi.product_id = r.product_id
        AND o.status = 'Completed'
    ) THEN 'Verified Purchase'
    ELSE 'Unverified'
  END AS buyer_status
FROM reviews r
ORDER BY r.review_id ASC;`,
    hint: "Use a CASE expression with a correlated EXISTS subquery checking completed orders and line items for matching customer and product IDs.",
    explanation:
      "A correlated EXISTS subquery inside a CASE expression tests whether the reviewer's customer_id has at least one Completed order containing the reviewed product_id in order_items. Using EXISTS stops scanning once the first matching purchase is found and avoids duplicating review rows when a customer bought the same item multiple times. Joining reviews directly to orders and order_items without deduplication is a common pitfall that multiplies review rows for repeat buyers.",
  },
  {
    id: 'q-342',
    title: 'Category Revenue Share of Total GMV (Window Ratio)',
    difficulty: 'Hard',
    topic: 'Business Analytics',
    databaseId: 'ecommerce',
    scenario:
      'Executive leadership wants a breakdown of Gross Merchandise Value (GMV) by category from Completed orders, along with each category’s percentage share of overall platform GMV.',
    description:
      'Aggregate completed line-item revenue (quantity times unit_price) per category as category_gmv, and compute each category\'s percentage share of total GMV rounded to 2 decimal places as gmv_share_pct. Return category_name, category_gmv, and gmv_share_pct ordered by category_gmv descending.',
    requiredColumns: ['category_name', 'category_gmv', 'gmv_share_pct'],
    orderMatters: true,
    starterQuery: `-- Marketplace GMV SQL: Category Share of Total GMV\nWITH CategoryRevenue AS (\n  SELECT c.category_name\n  -- TODO: Aggregate completed line-item revenue by category\n  FROM categories c\n)\nSELECT * FROM CategoryRevenue;`,
    solutionQuery: `WITH CategoryRevenue AS (
  SELECT
    c.category_name,
    SUM(oi.quantity * oi.unit_price) AS category_gmv
  FROM order_items oi
  JOIN orders o ON oi.order_id = o.order_id
  JOIN products p ON oi.product_id = p.product_id
  JOIN categories c ON p.category_id = c.category_id
  WHERE o.status = 'Completed'
  GROUP BY c.category_id, c.category_name
)
SELECT
  category_name,
  category_gmv,
  ROUND(category_gmv * 100.0 / SUM(category_gmv) OVER (), 2) AS gmv_share_pct
FROM CategoryRevenue
ORDER BY category_gmv DESC;`,
    hint: "Aggregate completed line-item revenue per category in a CTE, then divide by the grand total computed via an unpartitioned window sum.",
    explanation:
      "First, a CTE joins completed orders through order_items, products, and categories to compute category_gmv via SUM(oi.quantity * oi.unit_price). In the outer query, SUM(category_gmv) OVER () calculates grand total GMV across all grouped categories so each category's percentage share is computed in one expression. Computing the grand total with a separate scalar subquery is an alternative, while multiplying by 100.0 ensures floating-point accuracy before rounding.",
  },

  // =========================================================================
  // 3. FINTECH, RISK & BANKING LEDGER (fintech_banking) — q-343 to q-347
  // =========================================================================
  {
    id: 'q-343',
    title: 'Rapid Duplicate Charge / Velocity Anomaly Detection (LAG)',
    difficulty: 'Hard',
    topic: 'Window Offsets (LEAD/LAG)',
    databaseId: 'fintech_banking',
    scenario:
      'Risk Engineering needs to detect double-swipe or retry card anomalies where the same account is charged the exact same amount at the same merchant in consecutive transactions.',
    description:
      'Among transactions with a non-null merchant_id, identify repeat charges where the same account_id, merchant_id, and amount appeared in an immediately preceding transaction ordered by txn_date ascending. Return txn_id, account_id, merchant_id, amount, prev_txn_date, and txn_date ordered by txn_id ascending.',
    requiredColumns: [
      'txn_id',
      'account_id',
      'merchant_id',
      'amount',
      'prev_txn_date',
      'txn_date',
    ],
    orderMatters: true,
    starterQuery: `-- Payment Risk SQL: Duplicate Charge Velocity Detection\nWITH VelocityCheck AS (\n  SELECT txn_id, account_id, merchant_id, amount, txn_date\n  -- TODO: Compare each merchant transaction against the previous matching charge\n  FROM transactions\n  WHERE merchant_id IS NOT NULL\n)\nSELECT * FROM VelocityCheck;`,
    solutionQuery: `WITH VelocityCheck AS (
  SELECT
    txn_id,
    account_id,
    merchant_id,
    amount,
    LAG(txn_date) OVER (
      PARTITION BY account_id, merchant_id, amount
      ORDER BY txn_date ASC
    ) AS prev_txn_date,
    txn_date
  FROM transactions
  WHERE merchant_id IS NOT NULL
)
SELECT
  txn_id,
  account_id,
  merchant_id,
  amount,
  prev_txn_date,
  txn_date
FROM VelocityCheck
WHERE prev_txn_date IS NOT NULL
ORDER BY txn_id ASC;`,
    hint: "Exclude null merchants, partition a window offset function by account, merchant, and amount ordered by txn_date, and keep rows with a prior match.",
    explanation:
      "Partitioning LAG(txn_date) by the composite key (account_id, merchant_id, amount) and ordering by txn_date isolates sequences of identical charges at the same merchant and dollar value per account. Filtering WHERE merchant_id IS NOT NULL prevents non-merchant transfers from pairing on null keys, and the outer WHERE prev_txn_date IS NOT NULL flags every repeat match. Using a self-join on transactions is an alternative, though it risks combinatorial row multiplication when the same amount repeats three or more times.",
  },
  {
    id: 'q-344',
    title: 'Account Net Cashflow & Signed Running Ledger',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'fintech_banking',
    scenario:
      'Core banking ledger engineers need a chronological transaction statement showing signed cashflow (+amount for Credit, -amount for Debit) and cumulative net cashflow per account.',
    description:
      'For every transaction, compute signed_amount (+amount for Credit, -amount for Debit) and cumulative_net_flow (each account\'s running total of signed_amount rounded to 2 decimal places, ordered chronologically by txn_date and txn_id ascending). Return txn_id, account_id, txn_type, signed_amount, and cumulative_net_flow ordered by account_id, txn_date, and txn_id ascending.',
    requiredColumns: [
      'txn_id',
      'account_id',
      'txn_type',
      'signed_amount',
      'cumulative_net_flow',
    ],
    orderMatters: true,
    starterQuery: `-- Core Banking Ledger SQL: Signed Running Ledger Balance\nSELECT txn_id, account_id, txn_type\nFROM transactions;`,
    solutionQuery: `WITH SignedTxns AS (
  SELECT
    txn_id,
    account_id,
    txn_type,
    txn_date,
    CASE WHEN txn_type = 'Credit' THEN amount ELSE -amount END AS signed_amount
  FROM transactions
)
SELECT
  txn_id,
  account_id,
  txn_type,
  signed_amount,
  ROUND(
    SUM(signed_amount) OVER (
      PARTITION BY account_id
      ORDER BY txn_date ASC, txn_id ASC
    ),
    2
  ) AS cumulative_net_flow
FROM SignedTxns
ORDER BY account_id ASC, txn_date ASC, txn_id ASC;`,
    hint: "Derive signed_amount in a CTE using CASE on txn_type, then apply a partitioned running SUM() window ordered by txn_date and txn_id.",
    explanation:
      "Converting Credit amounts to positive and Debit amounts to negative inside a CTE simplifies the outer query to a partitioned window sum: SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY txn_date ASC, txn_id ASC). Including txn_id as a tie-breaker after txn_date guarantees a deterministic cumulative ledger order when two transactions share the same timestamp. Omitting PARTITION BY account_id or forgetting txn_id in ORDER BY produces cross-account sums or ties that jump together in SQLite's default RANGE frame.",
  },
  {
    id: 'q-345',
    title: 'Customer Debt-to-Liquidity Risk Ratio',
    difficulty: 'Hard',
    topic: 'Common Table Expressions',
    databaseId: 'fintech_banking',
    scenario:
      'Credit underwriting models evaluate each borrower’s active loan principal relative to their liquid bank balance.',
    description:
      'Join accounts and Active loans to return customer_name, account_id, balance, principal_amount, and debt_to_balance_ratio (principal_amount divided by balance, rounded to 2 decimal places). Order by debt_to_balance_ratio descending.',
    requiredColumns: [
      'customer_name',
      'account_id',
      'balance',
      'principal_amount',
      'debt_to_balance_ratio',
    ],
    orderMatters: true,
    starterQuery: `-- Credit Underwriting SQL: Debt-to-Liquidity Ratio\nSELECT a.customer_name, a.account_id, a.balance, l.principal_amount\nFROM accounts a\nJOIN loans l ON a.account_id = l.account_id;`,
    solutionQuery: `SELECT
  a.customer_name,
  a.account_id,
  a.balance,
  l.principal_amount,
  ROUND(l.principal_amount * 1.0 / a.balance, 2) AS debt_to_balance_ratio
FROM accounts a
JOIN loans l ON a.account_id = l.account_id
WHERE l.status = 'Active'
ORDER BY debt_to_balance_ratio DESC;`,
    hint: "Join accounts with loans filtered to Active status, then compute the ratio using floating-point division rounded to 2 decimal places.",
    explanation:
      "An inner join between accounts and loans filtered by status = 'Active' pairs each borrower's active principal_amount with their current liquidity balance. Multiplying principal_amount by 1.0 before dividing by balance enforces floating-point division so ROUND(..., 2) accurately measures the leverage ratio. A common mistake is omitting the active status filter, which mixes paid-off or defaulted loans into current risk ratios.",
  },
  {
    id: 'q-346',
    title: 'Merchant Category Share of Wallet per Account',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'fintech_banking',
    scenario:
      'Personal finance analytics features show cardholders what percentage of their total debit spending goes to each merchant category.',
    description:
      'For all Debit transactions matched to a merchant, calculate category_spend (sum of amount rounded to 2 decimal places) per account_id and merchant category, plus wallet_share_pct (percentage of that account\'s total debit merchant spend, rounded to 2 decimal places). Order by account_id ascending, wallet_share_pct descending, and category ascending.',
    requiredColumns: [
      'account_id',
      'category',
      'category_spend',
      'wallet_share_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Card Spend Analytics SQL: Share of Wallet by Category\nWITH AccountCategorySpend AS (\n  SELECT t.account_id, m.category\n  -- TODO: Aggregate debit spend per account and merchant category\n  FROM transactions t\n  JOIN merchants m ON t.merchant_id = m.merchant_id\n)\nSELECT * FROM AccountCategorySpend;`,
    solutionQuery: `WITH AccountCategorySpend AS (
  SELECT
    t.account_id,
    m.category,
    ROUND(SUM(t.amount), 2) AS category_spend
  FROM transactions t
  JOIN merchants m ON t.merchant_id = m.merchant_id
  WHERE t.txn_type = 'Debit'
  GROUP BY t.account_id, m.category
)
SELECT
  account_id,
  category,
  category_spend,
  ROUND(
    category_spend * 100.0 / SUM(category_spend) OVER (PARTITION BY account_id),
    2
  ) AS wallet_share_pct
FROM AccountCategorySpend
ORDER BY account_id ASC, wallet_share_pct DESC, category ASC;`,
    hint: "Aggregate Debit merchant spend per account and category in a CTE first, then divide by a partitioned window sum per account.",
    explanation:
      "A two-stage aggregation first joins Debit transactions to merchants and groups by account_id and category to produce category_spend. The outer query then uses SUM(category_spend) OVER (PARTITION BY account_id) as the denominator for each account's wallet_share_pct without needing a second join or subquery. Because the inner join excludes transactions without a merchant_id, shares sum to 100% of merchant debit spend per account; filtering WHERE t.txn_type = 'Debit' in the CTE prevents credits from distorting spend shares.",
  },
  {
    id: 'q-347',
    title: 'High-Value Outlier Transactions (> 2x Account Average)',
    difficulty: 'Medium',
    topic: 'Window Functions & Ranking',
    databaseId: 'fintech_banking',
    scenario:
      'Anomaly detection pipelines flag any debit transaction whose dollar amount is more than double the average debit transaction amount for that specific account.',
    description:
      'For Debit transactions, compute each account\'s average debit transaction amount (returned as account_avg_debit rounded to 2 decimal places) and return txn_id, account_id, amount, and account_avg_debit for transactions strictly exceeding twice the account\'s unrounded average debit amount. Order by amount descending.',
    requiredColumns: ['txn_id', 'account_id', 'amount', 'account_avg_debit'],
    orderMatters: true,
    starterQuery: `-- Transaction Anomaly SQL: Outlier Debit Detection\nWITH DebitStats AS (\n  SELECT txn_id, account_id, amount\n  -- TODO: Compute each account's average debit amount\n  FROM transactions\n  WHERE txn_type = 'Debit'\n)\nSELECT * FROM DebitStats;`,
    solutionQuery: `WITH DebitStats AS (
  SELECT
    txn_id,
    account_id,
    amount,
    AVG(amount) OVER (PARTITION BY account_id) AS raw_avg,
    ROUND(AVG(amount) OVER (PARTITION BY account_id), 2) AS account_avg_debit
  FROM transactions
  WHERE txn_type = 'Debit'
)
SELECT
  txn_id,
  account_id,
  amount,
  account_avg_debit
FROM DebitStats
WHERE amount > 2 * raw_avg
ORDER BY amount DESC;`,
    hint: "Compute each account's partitioned average debit inside a CTE over Debit transactions, then keep amounts over twice the unrounded mean.",
    explanation:
      "Inside the DebitStats CTE, filtering WHERE txn_type = 'Debit' and applying AVG(amount) OVER (PARTITION BY account_id) computes each account's personal debit mean without collapsing individual transaction rows. Keeping the unrounded raw_avg alongside the rounded display column ensures the outer WHERE amount > 2 * raw_avg comparison avoids boundary rounding drift. Filtering Debit status only in the outer query would let Credit deposits skew the debit mean.",
  },

  // =========================================================================
  // 4. SAAS PRODUCT TELEMETRY & REVENUE OPS (saas_analytics) — q-348 to q-353
  // =========================================================================
  {
    id: 'q-348',
    title: 'User Session Event Sequencing (LEAD)',
    difficulty: 'Hard',
    topic: 'Window Offsets (LEAD/LAG)',
    databaseId: 'saas_analytics',
    scenario:
      'Product growth analysts want to trace user workflow transitions by pairing each telemetry event with the immediate next event triggered by the same user.',
    description:
      'From the events table, pair each event with the next event triggered by the same user chronologically (ordered by event_timestamp ascending) as next_event. Return user_id, event_name, next_event, and event_timestamp only for transitions where a next event exists, ordered by user_id ascending and event_timestamp ascending.',
    requiredColumns: [
      'user_id',
      'event_name',
      'next_event',
      'event_timestamp',
    ],
    orderMatters: true,
    starterQuery: `-- Product Telemetry SQL: User Event Transition Sequence\nWITH EventFlow AS (\n  SELECT user_id, event_name, event_timestamp\n  -- TODO: Capture the immediate next event for each user\n  FROM events\n)\nSELECT * FROM EventFlow;`,
    solutionQuery: `WITH EventFlow AS (
  SELECT
    user_id,
    event_name,
    LEAD(event_name) OVER (
      PARTITION BY user_id
      ORDER BY event_timestamp ASC
    ) AS next_event,
    event_timestamp
  FROM events
)
SELECT
  user_id,
  event_name,
  next_event,
  event_timestamp
FROM EventFlow
WHERE next_event IS NOT NULL
ORDER BY user_id ASC, event_timestamp ASC;`,
    hint: "Pair each event with the same user's immediately following event inside a CTE using a lookahead window function, then drop trailing events.",
    explanation:
      "Applying LEAD(event_name) OVER (PARTITION BY user_id ORDER BY event_timestamp ASC) inside a CTE fetches the next chronological event name for every row in a user's stream. The outer query filters out each user's final event where next_event IS NULL so only complete state-transition pairs remain. A common mistake is omitting PARTITION BY user_id, which links one user's last action to another user's first action, or using a self-join that duplicates rows when multiple events share timestamps.",
  },
  {
    id: 'q-349',
    title: 'Acquisition Channel MRR & Paid Conversion Rate',
    difficulty: 'Hard',
    topic: 'Business Analytics',
    databaseId: 'saas_analytics',
    scenario:
      'Revenue Operations wants to evaluate marketing efficiency across acquisition channels (utm_source) by comparing total signups, active paying subscribers, and active Monthly Recurring Revenue (MRR).',
    description:
      'For each acquisition channel (utm_source), include all registered users and match active paid subscriptions (status \'active\' with monthly_price > 0) to calculate distinct total_users, distinct paid_users, active_mrr (sum of active paid monthly_price, or 0), and paid_conversion_pct (percentage of total_users who are paid_users, rounded to 2 decimal places). Order by active_mrr descending and utm_source ascending.',
    requiredColumns: [
      'utm_source',
      'total_users',
      'paid_users',
      'active_mrr',
      'paid_conversion_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Revenue Ops SQL: Channel MRR & Conversion Efficiency\nSELECT u.utm_source\nFROM users u\nLEFT JOIN subscriptions s ON u.user_id = s.user_id;`,
    solutionQuery: `SELECT
  u.utm_source,
  COUNT(DISTINCT u.user_id) AS total_users,
  COUNT(DISTINCT s.user_id) AS paid_users,
  COALESCE(SUM(s.monthly_price), 0) AS active_mrr,
  ROUND(COUNT(DISTINCT s.user_id) * 100.0 / COUNT(DISTINCT u.user_id), 2) AS paid_conversion_pct
FROM users u
LEFT JOIN subscriptions s
  ON u.user_id = s.user_id
  AND s.status = 'active'
  AND s.monthly_price > 0
GROUP BY u.utm_source
ORDER BY active_mrr DESC, u.utm_source ASC;`,
    hint: "LEFT JOIN users to subscriptions while keeping the active and positive-price conditions in the ON clause so non-converting channels are preserved.",
    explanation:
      "Using a LEFT JOIN from users to subscriptions preserves all acquisition channels, while placing s.status = 'active' AND s.monthly_price > 0 inside the ON clause restricts matched rows to active paid subscriptions without dropping free or churned users. COALESCE(SUM(s.monthly_price), 0) turns unmatched channel totals into 0, and COUNT(DISTINCT s.user_id) divided by COUNT(DISTINCT u.user_id) computes paid_conversion_pct. Putting the subscription filters in WHERE is a common error that turns the outer join into an inner join and hides 0% channels.",
  },
  {
    id: 'q-350',
    title: 'Free-to-Paid Tier Upgrade Users (Multi-Subscription History)',
    difficulty: 'Hard',
    topic: 'Interview Challenges',
    databaseId: 'saas_analytics',
    scenario:
      'Product-Led Growth (PLG) data scientists want to identify users who started on a Free subscription and also hold an active paid subscription.',
    description:
      'Find users who hold both a \'Free\' plan record and an active paid subscription (status \'active\' with monthly_price > 0). Return user_id, email, the active paid plan name as paid_plan_name, and monthly_price ordered by user_id ascending.',
    requiredColumns: ['user_id', 'email', 'paid_plan_name', 'monthly_price'],
    orderMatters: true,
    starterQuery: `-- Product-Led Growth SQL: Free-to-Paid Upgraders\nSELECT u.user_id, u.email\nFROM users u;`,
    solutionQuery: `SELECT
  u.user_id,
  u.email,
  paid.plan_name AS paid_plan_name,
  paid.monthly_price
FROM users u
JOIN subscriptions paid
  ON u.user_id = paid.user_id
  AND paid.status = 'active'
  AND paid.monthly_price > 0
WHERE EXISTS (
  SELECT 1
  FROM subscriptions free_sub
  WHERE free_sub.user_id = u.user_id
    AND free_sub.plan_name = 'Free'
)
ORDER BY u.user_id ASC;`,
    hint: "Join users to their active paid subscription and verify a prior Free plan record with a correlated EXISTS subquery.",
    explanation:
      "Joining users to subscriptions on active paid criteria identifies current paying accounts, while a correlated EXISTS subquery checks whether the same user_id also has a row with plan_name = 'Free'. Using EXISTS avoids multiplying result rows if a user held multiple historical Free records, unlike an unaggregated second join. Alternatively, you could group subscriptions by user_id and use HAVING with conditional counts, though joining afterward is still required to fetch the active plan details.",
  },
  {
    id: 'q-351',
    title: 'Silent Signups (Zero Telemetry Events)',
    difficulty: 'Medium',
    topic: 'LEFT & Outer Joins',
    databaseId: 'saas_analytics',
    scenario:
      'Onboarding engineers want to re-engage registered users who signed up for an account but have never triggered a single telemetry event.',
    description:
      'Find all users in the users table who have zero records in the events table. Return user_id, email, signup_date, and utm_source ordered by signup_date ascending, user_id ascending.',
    requiredColumns: ['user_id', 'email', 'signup_date', 'utm_source'],
    orderMatters: true,
    starterQuery: `-- Onboarding Analytics SQL: Silent Signups (Anti-Join)\nSELECT u.user_id, u.email, u.signup_date, u.utm_source\nFROM users u;`,
    solutionQuery: `SELECT
  u.user_id,
  u.email,
  u.signup_date,
  u.utm_source
FROM users u
LEFT JOIN events e ON u.user_id = e.user_id
WHERE e.event_id IS NULL
ORDER BY u.signup_date ASC, u.user_id ASC;`,
    hint: "Left join users to events and retain only rows where no event matched.",
    explanation:
      "A LEFT JOIN anti-join from users to events preserves registered users with zero activity logs by setting event columns to NULL, allowing WHERE e.event_id IS NULL to isolate inactive signups cleanly. Checking the primary key e.event_id with IS NULL (rather than =) reliably detects unmatched rows. A correlated NOT EXISTS subquery on events sorted by signup_date and user_id produces identical results.",
  },
  {
    id: 'q-352',
    title: 'Subscription Churn Duration in Days',
    difficulty: 'Medium',
    topic: 'Date & Time Functions',
    databaseId: 'saas_analytics',
    scenario:
      'Customer Success wants to calculate the exact lifespan in days of every churned paid subscription before cancellation.',
    description:
      'For all churned paid subscriptions (status \'churned\' and monthly_price > 0), return sub_id, user_id, plan_name, start_date, end_date, and active_days (the integer number of days between start_date and end_date). Order by active_days descending and sub_id ascending.',
    requiredColumns: [
      'sub_id',
      'user_id',
      'plan_name',
      'start_date',
      'end_date',
      'active_days',
    ],
    orderMatters: true,
    starterQuery: `-- Subscription Retention SQL: Churned Subscription Lifespan\nSELECT sub_id, user_id, plan_name, start_date, end_date\nFROM subscriptions\nWHERE status = 'churned';`,
    solutionQuery: `SELECT
  sub_id,
  user_id,
  plan_name,
  start_date,
  end_date,
  CAST(julianday(end_date) - julianday(start_date) AS INTEGER) AS active_days
FROM subscriptions
WHERE status = 'churned'
  AND monthly_price > 0
ORDER BY active_days DESC, sub_id ASC;`,
    hint: "Filter for churned subscriptions with positive monthly_price and compute elapsed whole days using SQLite's julianday().",
    explanation:
      "Filtering WHERE status = 'churned' AND monthly_price > 0 isolates cancelled paid subscriptions, and CAST(julianday(end_date) - julianday(start_date) AS INTEGER) calculates exact active tenure days. Converting ISO dates with julianday() prevents SQLite from coercing date strings into leading year integers during subtraction. Watch out for omitting monthly_price > 0, which would include free-tier churn.",
  },

  // =========================================================================
  // 5. STREAMING & CONTENT DATA SCIENCE (cinema_streaming) — q-353 to q-357
  // =========================================================================
  {
    id: 'q-353',
    title: 'Blockbuster ROI Multiple & Genre Rank (Window Ranking)',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'cinema_streaming',
    scenario:
      'Studio acquisition executives evaluate films by their Return on Investment multiple (box_office_millions / budget_millions) relative to other films in the same genre.',
    description:
      'Join movies and genres to calculate roi_multiple (box_office_millions divided by budget_millions, rounded to 2 decimal places) and genre_roi_rank (rank within each genre ordered by unrounded ROI descending without gaps on ties). Return genre_name, title, budget_millions, box_office_millions, roi_multiple, and genre_roi_rank ordered by roi_multiple descending and title ascending.',
    requiredColumns: [
      'genre_name',
      'title',
      'budget_millions',
      'box_office_millions',
      'roi_multiple',
      'genre_roi_rank',
    ],
    orderMatters: true,
    starterQuery: `-- Studio Analytics SQL: Film ROI Multiple & Genre Rank\nSELECT g.genre_name, m.title\nFROM movies m\nJOIN genres g ON m.genre_id = g.genre_id;`,
    solutionQuery: `SELECT
  g.genre_name,
  m.title,
  m.budget_millions,
  m.box_office_millions,
  ROUND(m.box_office_millions * 1.0 / m.budget_millions, 2) AS roi_multiple,
  DENSE_RANK() OVER (
    PARTITION BY m.genre_id
    ORDER BY m.box_office_millions * 1.0 / m.budget_millions DESC
  ) AS genre_roi_rank
FROM movies m
JOIN genres g ON m.genre_id = g.genre_id
ORDER BY roi_multiple DESC, m.title ASC;`,
    hint: "Join movies to genres, compute ROI with floating-point division, and apply a gapless window ranking function partitioned by genre.",
    explanation:
      "Joining movies with genres lets you compute each film's roi_multiple via floating-point division alongside DENSE_RANK() OVER (PARTITION BY m.genre_id ORDER BY m.box_office_millions * 1.0 / m.budget_millions DESC) for gapless within-genre ranking. Ranking by the unrounded expression inside OVER() ensures ties and ordering reflect true underlying ratios rather than rounded display values. A common mistake is sorting DENSE_RANK() by the rounded alias or using RANK(), which leaves gaps on tied ratios.",
  },
  {
    id: 'q-354',
    title: 'Lead-Role Box Office Bankability by Actor',
    difficulty: 'Hard',
    topic: 'Common Table Expressions',
    databaseId: 'cinema_streaming',
    scenario:
      'Talent casting analysts measure an actor’s bankability by totaling the box office gross of movies where the actor held top-2 billing (billing_order <= 2).',
    description:
      'Include only cast appearances with billing_order <= 2 and aggregate per actor to return actor_name, starred_films_count, and total_box_office_millions (sum of box_office_millions rounded to 1 decimal place). Order by total_box_office_millions descending and actor_name ascending.',
    requiredColumns: [
      'actor_name',
      'starred_films_count',
      'total_box_office_millions',
    ],
    orderMatters: true,
    starterQuery: `-- Talent Analytics SQL: Lead Actor Bankability\nSELECT a.actor_name\nFROM actors a\nJOIN movie_cast mc ON a.actor_id = mc.actor_id\nJOIN movies m ON mc.movie_id = m.movie_id;`,
    solutionQuery: `SELECT
  a.actor_name,
  COUNT(m.movie_id) AS starred_films_count,
  ROUND(SUM(m.box_office_millions), 1) AS total_box_office_millions
FROM actors a
JOIN movie_cast mc ON a.actor_id = mc.actor_id
JOIN movies m ON mc.movie_id = m.movie_id
WHERE mc.billing_order <= 2
GROUP BY a.actor_id, a.actor_name
ORDER BY total_box_office_millions DESC, a.actor_name ASC;`,
    hint: "Join actors, movie_cast, and movies, restrict to billing_order at most 2, and aggregate per actor.",
    explanation:
      "Filtering WHERE mc.billing_order <= 2 after joining actors, movie_cast, and movies restricts box office attribution strictly to top-billed lead appearances before grouping by actor. Grouping by both a.actor_id and a.actor_name ensures distinct actors who share a name are never merged, while COUNT(m.movie_id) and ROUND(SUM(m.box_office_millions), 1) produce the required totals. Placing the billing_order filter in HAVING instead of WHERE fails because billing_order is a row-level attribute.",
  },
  {
    id: 'q-355',
    title: 'Movies Outperforming Genre Audience Score Benchmark',
    difficulty: 'Hard',
    topic: 'Common Table Expressions',
    databaseId: 'cinema_streaming',
    scenario:
      'Recommendation algorithms boost movies whose average user rating exceeds the overall average rating of their genre.',
    description:
      'Compute each rated movie\'s average user score and compare it against the average of movie scores within the same genre. Return title, genre_id, movie_score (rounded to 2 decimals), and genre_benchmark (rounded to 2 decimals) for movies whose unrounded score strictly exceeds their unrounded genre benchmark. Order by movie_score descending and title ascending.',
    requiredColumns: ['title', 'genre_id', 'movie_score', 'genre_benchmark'],
    orderMatters: true,
    starterQuery: `-- Recommendation Engine SQL: Movies Above Genre Rating Benchmark\nWITH MovieScores AS (\n  SELECT m.movie_id, m.title, m.genre_id\n  -- TODO: Compute each movie's average rating and compare to its genre average\n  FROM movies m\n)\nSELECT * FROM MovieScores;`,
    solutionQuery: `WITH MovieScores AS (
  SELECT
    m.movie_id,
    m.title,
    m.genre_id,
    AVG(r.score) AS raw_movie_score
  FROM movies m
  JOIN ratings r ON m.movie_id = r.movie_id
  GROUP BY m.movie_id, m.title, m.genre_id
),
GenreBenchmarks AS (
  SELECT
    title,
    genre_id,
    raw_movie_score,
    AVG(raw_movie_score) OVER (PARTITION BY genre_id) AS raw_genre_benchmark
  FROM MovieScores
)
SELECT
  title,
  genre_id,
  ROUND(raw_movie_score, 2) AS movie_score,
  ROUND(raw_genre_benchmark, 2) AS genre_benchmark
FROM GenreBenchmarks
WHERE raw_movie_score > raw_genre_benchmark
ORDER BY movie_score DESC, title ASC;`,
    hint: "Compute each movie's average score in a first CTE, derive each genre's average of those movie scores in a second CTE, then compare and round.",
    explanation:
      "Chaining two CTEs first aggregates AVG(r.score) per movie so every rated film receives equal weight regardless of review volume, and then uses AVG(raw_movie_score) OVER (PARTITION BY genre_id) to attach the genre's mean score to each movie row. Comparing raw_movie_score > raw_genre_benchmark before applying ROUND(..., 2) avoids rounding edge-case mismatches. Computing a raw genre average directly over the ratings table is a common mistake because movies with more ratings skew the genre mean.",
  },
  {
    id: 'q-356',
    title: 'Runtime Quartile Bucketing (NTILE Window)',
    difficulty: 'Medium',
    topic: 'Window Functions & Ranking',
    databaseId: 'cinema_streaming',
    scenario:
      'Content catalog UI designers group films into 4 runtime duration quartiles so viewers can filter between quick watches and epic features.',
    description:
      'Assign every movie into one of 4 runtime quartiles (runtime_quartile) ordered by duration_minutes ascending (with movie_id ascending as tiebreaker). Return title, duration_minutes, and runtime_quartile ordered by duration_minutes ascending and movie_id ascending.',
    requiredColumns: ['title', 'duration_minutes', 'runtime_quartile'],
    orderMatters: true,
    starterQuery: `-- Content Catalog SQL: Runtime Quartile Bucketing\nSELECT title, duration_minutes\nFROM movies;`,
    solutionQuery: `SELECT
  title,
  duration_minutes,
  NTILE(4) OVER (ORDER BY duration_minutes ASC, movie_id ASC) AS runtime_quartile
FROM movies
ORDER BY duration_minutes ASC, movie_id ASC;`,
    hint: "Distribute movies into four equal buckets ordered by duration_minutes and movie_id using a window tiling function.",
    explanation:
      "NTILE(4) OVER (ORDER BY duration_minutes ASC, movie_id ASC) partitions the sorted movie catalog into four evenly sized runtime quartiles numbered 1 through 4. Including movie_id ascending as a tie-breaker makes quartile assignment deterministic whenever two films share the same runtime. Mirroring the exact sort order in the outer ORDER BY clause keeps quartiles contiguous from shortest to longest.",
  },

  // =========================================================================
  // 6. ACADEMIC UNIVERSITY ANALYTICS (university) — q-357 to q-360
  // =========================================================================
  {
    id: 'q-357',
    title: 'Course Valedictorian / Top Scorer per Course (ROW_NUMBER)',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'university',
    scenario:
      'Academic deans want to award a course citation to the single highest-scoring student enrollment in each university course.',
    description:
      'Identify the single highest-scoring student in each course (breaking ties by lowest student_id). Return course_code, title, first_name, last_name, and grade_score ordered by course_code ascending.',
    requiredColumns: [
      'course_code',
      'title',
      'first_name',
      'last_name',
      'grade_score',
    ],
    orderMatters: true,
    starterQuery: `-- Academic Registry SQL: Top Student per Course\nWITH RankedEnrollments AS (\n  SELECT\n    c.course_code, c.title, s.first_name, s.last_name, e.grade_score\n    -- TODO: Add ranking partitioned by course_id\n  FROM enrollments e\n  JOIN students s ON e.student_id = s.student_id\n  JOIN courses c ON e.course_id = c.course_id\n)\nSELECT * FROM RankedEnrollments;`,
    solutionQuery: `WITH RankedEnrollments AS (
  SELECT
    c.course_code,
    c.title,
    s.first_name,
    s.last_name,
    e.grade_score,
    ROW_NUMBER() OVER (
      PARTITION BY e.course_id
      ORDER BY e.grade_score DESC, e.student_id ASC
    ) AS rn
  FROM enrollments e
  JOIN students s ON e.student_id = s.student_id
  JOIN courses c ON e.course_id = c.course_id
)
SELECT
  course_code,
  title,
  first_name,
  last_name,
  grade_score
FROM RankedEnrollments
WHERE rn = 1
ORDER BY course_code ASC;`,
    hint: "Use a window row-numbering function partitioned by course with grade descending and student_id ascending as a tie-breaker, then pick rank 1.",
    explanation:
      "This top-1-per-group query uses ROW_NUMBER() OVER (PARTITION BY e.course_id ORDER BY e.grade_score DESC, e.student_id ASC) inside a CTE after joining enrollments, students, and courses. Adding e.student_id ASC as a secondary sort key inside OVER() guarantees deterministic tie-breaking, and the outer WHERE clause isolates rn = 1. Using RANK() instead of ROW_NUMBER() is a common mistake here because it returns multiple winners on tied top scores, violating the single-valedictorian requirement.",
  },
  {
    id: 'q-358',
    title: 'Student Credit-Weighted GPA Calculation',
    difficulty: 'Hard',
    topic: 'Aggregate Functions',
    databaseId: 'university',
    scenario:
      'The Registrar’s office calculates each student’s credit-weighted numerical average across all completed course enrollments.',
    description:
      'For each enrolled student, calculate total_credits and credit-weighted average grade_score rounded to 2 decimal places as weighted_avg_score. Return student_id, first_name, last_name, total_credits, and weighted_avg_score ordered by weighted_avg_score descending and student_id ascending.',
    requiredColumns: [
      'student_id',
      'first_name',
      'last_name',
      'total_credits',
      'weighted_avg_score',
    ],
    orderMatters: true,
    starterQuery: `-- University Registrar SQL: Credit-Weighted Student Average\nSELECT s.student_id, s.first_name, s.last_name\nFROM students s\nJOIN enrollments e ON s.student_id = e.student_id\nJOIN courses c ON e.course_id = c.course_id;`,
    solutionQuery: `SELECT
  s.student_id,
  s.first_name,
  s.last_name,
  SUM(c.credits) AS total_credits,
  ROUND(SUM(e.grade_score * c.credits) * 1.0 / SUM(c.credits), 2) AS weighted_avg_score
FROM students s
JOIN enrollments e ON s.student_id = e.student_id
JOIN courses c ON e.course_id = c.course_id
GROUP BY s.student_id, s.first_name, s.last_name
ORDER BY weighted_avg_score DESC, s.student_id ASC;`,
    hint: "Join students, enrollments, and courses, weight each grade_score by course credits inside SUM(), and divide by total credits.",
    explanation:
      "Joining students, enrollments, and courses brings each course's credit weight alongside grade_score so SUM(e.grade_score * c.credits) * 1.0 / SUM(c.credits) computes a true credit-weighted average. Multiplying the numerator by 1.0 prevents integer truncation if both operands are integers, and grouping by student_id, first_name, and last_name produces one summary row per enrolled student. Using AVG(e.grade_score) is a common mistake that treats 1-credit and 4-credit courses equally.",
  },
  {
    id: 'q-359',
    title: 'Student Term-over-Term Grade Progression (Fall 2022 vs Spring 2023)',
    difficulty: 'Hard',
    topic: 'Common Table Expressions',
    databaseId: 'university',
    scenario:
      'Academic advisors want to compare each student’s average score in Fall 2022 against their average score in Spring 2023 to measure academic momentum.',
    description:
      'For students enrolled in both \'Fall 2022\' and \'Spring 2023\', compute fall_avg (average grade_score in Fall 2022, rounded to 2 decimals), spring_avg (average grade_score in Spring 2023, rounded to 2 decimals), and score_delta (spring_avg minus fall_avg, rounded to 2 decimals). Return student_id, fall_avg, spring_avg, and score_delta ordered by score_delta descending and student_id ascending.',
    requiredColumns: ['student_id', 'fall_avg', 'spring_avg', 'score_delta'],
    orderMatters: true,
    starterQuery: `-- Academic Progression SQL: Fall 2022 vs Spring 2023\nWITH TermAverages AS (\n  SELECT student_id\n  -- TODO: Compute Fall 2022 and Spring 2023 average scores per student\n  FROM enrollments\n  GROUP BY student_id\n)\nSELECT * FROM TermAverages;`,
    solutionQuery: `WITH TermAverages AS (
  SELECT
    student_id,
    ROUND(AVG(CASE WHEN term = 'Fall 2022' THEN grade_score END), 2) AS fall_avg,
    ROUND(AVG(CASE WHEN term = 'Spring 2023' THEN grade_score END), 2) AS spring_avg
  FROM enrollments
  GROUP BY student_id
)
SELECT
  student_id,
  fall_avg,
  spring_avg,
  ROUND(spring_avg - fall_avg, 2) AS score_delta
FROM TermAverages
WHERE fall_avg IS NOT NULL
  AND spring_avg IS NOT NULL
ORDER BY score_delta DESC, student_id ASC;`,
    hint: "Pivot Fall 2022 and Spring 2023 average scores into separate columns per student using conditional aggregation, then keep students with both terms.",
    explanation:
      "Inside a CTE, conditional aggregation with AVG(CASE WHEN term = ... THEN grade_score END) pivots term-specific averages into fall_avg and spring_avg columns in a single scan over enrollments. Filtering the outer query where both fall_avg and spring_avg are NOT NULL keeps only students enrolled in both terms before subtracting for score_delta. A common pitfall is putting ELSE 0 inside CASE WHEN, which drags down averages with fake zero scores instead of letting AVG() ignore NULLs.",
  },
  {
    id: 'q-360',
    title: 'Faculty Teaching Load & Enrolled Student Reach',
    difficulty: 'Medium',
    topic: 'LEFT & Outer Joins',
    databaseId: 'university',
    scenario:
      'Department chairs want to review each professor’s teaching reach by counting how many courses they teach and the total number of student enrollments across those courses.',
    description:
      'Include every professor (even those teaching zero courses) and calculate distinct courses_taught and total_enrollments across their courses. Return name as professor_name, courses_taught, and total_enrollments ordered by total_enrollments descending and professor_name ascending.',
    requiredColumns: ['professor_name', 'courses_taught', 'total_enrollments'],
    orderMatters: true,
    starterQuery: `-- Faculty Reach SQL: Courses & Student Enrollments per Professor\nSELECT p.name AS professor_name\nFROM professors p\nLEFT JOIN courses c ON p.prof_id = c.prof_id\nLEFT JOIN enrollments e ON c.course_id = e.course_id;`,
    solutionQuery: `SELECT
  p.name AS professor_name,
  COUNT(DISTINCT c.course_id) AS courses_taught,
  COUNT(e.enrollment_id) AS total_enrollments
FROM professors p
LEFT JOIN courses c ON p.prof_id = c.prof_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY p.prof_id, p.name
ORDER BY total_enrollments DESC, professor_name ASC;`,
    hint: "Left join professors to courses and enrollments, then count distinct course IDs separately from total enrollment IDs.",
    explanation:
      "Chaining LEFT JOIN courses and LEFT JOIN enrollments from professors preserves faculty teaching zero classes, while COUNT(DISTINCT c.course_id) prevents multiple enrolled students per course from inflating courses_taught. Meanwhile, COUNT(e.enrollment_id) counts actual enrollments and returns 0 when unmatched. Using COUNT(c.course_id) without DISTINCT is a common fan-out bug that makes courses_taught equal total_enrollments.",
  },

  // =========================================================================
  // 7. PUBLIC LIBRARY CIRCULATION ANALYTICS (library_system) — q-361 to q-364
  // =========================================================================
  {
    id: 'q-361',
    title: 'Real-Time Book Copy Availability & Utilization Rate',
    difficulty: 'Hard',
    topic: 'CASE & Conditionals',
    databaseId: 'library_system',
    scenario:
      'Library inventory systems must compute how many physical copies of each book are currently checked out (return_date IS NULL) versus available on the shelf.',
    description:
      'For every book (including titles with zero loans), count currently unreturned copies as active_checkouts, compute available_copies (copies_total minus active_checkouts), and compute utilization_pct (percentage of copies_total currently checked out, rounded to 2 decimal places). Return book_id, title, copies_total, active_checkouts, available_copies, and utilization_pct ordered by utilization_pct descending and book_id ascending.',
    requiredColumns: [
      'book_id',
      'title',
      'copies_total',
      'active_checkouts',
      'available_copies',
      'utilization_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Library Inventory SQL: Real-Time Shelf Availability\nSELECT b.book_id, b.title, b.copies_total\nFROM books b\nLEFT JOIN book_loans bl ON b.book_id = bl.book_id;`,
    solutionQuery: `WITH BookCheckoutCounts AS (
  SELECT
    b.book_id,
    b.title,
    b.copies_total,
    SUM(CASE WHEN bl.loan_id IS NOT NULL AND bl.return_date IS NULL THEN 1 ELSE 0 END) AS active_checkouts
  FROM books b
  LEFT JOIN book_loans bl ON b.book_id = bl.book_id
  GROUP BY b.book_id, b.title, b.copies_total
)
SELECT
  book_id,
  title,
  copies_total,
  active_checkouts,
  (copies_total - active_checkouts) AS available_copies,
  ROUND(active_checkouts * 100.0 / copies_total, 2) AS utilization_pct
FROM BookCheckoutCounts
ORDER BY utilization_pct DESC, book_id ASC;`,
    hint: "LEFT JOIN books to book_loans, conditionally count unreturned loans per book in a CTE, then compute available copies and utilization percentage.",
    explanation:
      "A LEFT JOIN from books to book_loans preserves titles that have never been borrowed, while SUM(CASE WHEN bl.loan_id IS NOT NULL AND bl.return_date IS NULL THEN 1 ELSE 0 END) counts active checkouts without counting unmatched NULL left-join rows. Subtracting active_checkouts from copies_total and dividing active_checkouts * 100.0 by copies_total in the outer query yields available_copies and utilization_pct. Checking only bl.return_date IS NULL without bl.loan_id IS NOT NULL is a common bug that mistakenly counts unborrowed books as having 1 active checkout.",
  },
  {
    id: 'q-362',
    title: 'Completed Loan Borrowing Duration vs Due Date Slack',
    difficulty: 'Medium',
    topic: 'Date & Time Functions',
    databaseId: 'library_system',
    scenario:
      'Circulation analysts want to compare how many days patrons actually kept returned books versus how many days early or late they returned them relative to due_date.',
    description:
      'For all returned book loans, calculate whole days kept between borrow_date and return_date as days_borrowed, and whole days past due between due_date and return_date as days_past_due (negative for early returns). Return loan_id, book_id, member_id, days_borrowed, days_past_due, and late_fee ordered by days_past_due descending and loan_id ascending.',
    requiredColumns: [
      'loan_id',
      'book_id',
      'member_id',
      'days_borrowed',
      'days_past_due',
      'late_fee',
    ],
    orderMatters: true,
    starterQuery: `-- Circulation SQL: Loan Duration & Overdue Slack\nSELECT loan_id, book_id, member_id, late_fee\nFROM book_loans\nWHERE return_date IS NOT NULL;`,
    solutionQuery: `SELECT
  loan_id,
  book_id,
  member_id,
  CAST(julianday(return_date) - julianday(borrow_date) AS INTEGER) AS days_borrowed,
  CAST(julianday(return_date) - julianday(due_date) AS INTEGER) AS days_past_due,
  late_fee
FROM book_loans
WHERE return_date IS NOT NULL
ORDER BY days_past_due DESC, loan_id ASC;`,
    hint: "Filter returned loans and subtract julianday values for both duration kept and days past due_date.",
    explanation:
      "Filtering WHERE return_date IS NOT NULL limits the calculation to completed loans so subtracting julianday(borrow_date) from julianday(return_date) yields days_borrowed and subtracting julianday(due_date) yields days_past_due. Keeping the signed difference for days_past_due naturally produces negative numbers for early returns and positive counts for overdue ones. Swapping the subtraction order (due minus return) flips the sign and inverts delinquency sorting.",
  },
  {
    id: 'q-363',
    title: 'Patron Genre Diversity & Total Pages Read',
    difficulty: 'Medium',
    topic: 'INNER & Multi-Table Joins',
    databaseId: 'library_system',
    scenario:
      'Reading challenge designers want to reward members based on the number of distinct genres they have borrowed and total pages across those borrowed books.',
    description:
      'For each member with at least one loan, compute books_borrowed, distinct_genres, and total_pages_borrowed across all their borrowed books. Return name, books_borrowed, distinct_genres, and total_pages_borrowed ordered by total_pages_borrowed descending and name ascending.',
    requiredColumns: [
      'name',
      'books_borrowed',
      'distinct_genres',
      'total_pages_borrowed',
    ],
    orderMatters: true,
    starterQuery: `-- Reader Engagement SQL: Patron Genre Diversity & Volume\nSELECT m.name\nFROM members m\nJOIN book_loans bl ON m.member_id = bl.member_id\nJOIN books b ON bl.book_id = b.book_id;`,
    solutionQuery: `SELECT
  m.name,
  COUNT(bl.loan_id) AS books_borrowed,
  COUNT(DISTINCT b.genre) AS distinct_genres,
  SUM(b.pages) AS total_pages_borrowed
FROM members m
JOIN book_loans bl ON m.member_id = bl.member_id
JOIN books b ON bl.book_id = b.book_id
GROUP BY m.member_id, m.name
ORDER BY total_pages_borrowed DESC, m.name ASC;`,
    hint: "Join members, book_loans, and books, group by member, and combine row counts, distinct genre counts, and page sums.",
    explanation:
      "Joining members -> book_loans -> books attributes each loan's book genre and page count to the borrowing patron, and grouping by m.member_id and m.name lets COUNT(bl.loan_id), COUNT(DISTINCT b.genre), and SUM(b.pages) summarize activity in one pass. Using COUNT(DISTINCT b.genre) prevents borrowing two books of the same genre from inflating distinct_genres. Switching to LEFT JOIN is only needed if zero-loan members were requested.",
  },
  {
    id: 'q-364',
    title: 'Author Page-Volume Ranking Within Country',
    difficulty: 'Medium',
    topic: 'Window Functions & Ranking',
    databaseId: 'library_system',
    scenario:
      'Literary archivists want to rank authors within each country by the total page count of their cataloged books.',
    description:
      'Aggregate catalog_books and total_catalog_pages per author, then rank authors within their country by total_catalog_pages descending (allowing gaps on ties) as country_rank. Return country, author_name, catalog_books, total_catalog_pages, and country_rank ordered by country ascending, country_rank ascending, and author_name ascending.',
    requiredColumns: [
      'country',
      'author_name',
      'catalog_books',
      'total_catalog_pages',
      'country_rank',
    ],
    orderMatters: true,
    starterQuery: `-- Literary Archive SQL: Author Ranking by Country\nSELECT a.country, a.author_name\nFROM authors a\nJOIN books b ON a.author_id = b.author_id;`,
    solutionQuery: `SELECT
  a.country,
  a.author_name,
  COUNT(b.book_id) AS catalog_books,
  SUM(b.pages) AS total_catalog_pages,
  RANK() OVER (
    PARTITION BY a.country
    ORDER BY SUM(b.pages) DESC
  ) AS country_rank
FROM authors a
JOIN books b ON a.author_id = b.author_id
GROUP BY a.author_id, a.country, a.author_name
ORDER BY a.country ASC, country_rank ASC, a.author_name ASC;`,
    hint: "Join authors and books, group by author and country, and rank by aggregated page sum within each country partition.",
    explanation:
      "Grouping authors joined with books by a.author_id, a.country, and a.author_name aggregates catalog_books and total_catalog_pages, while RANK() OVER (PARTITION BY a.country ORDER BY SUM(b.pages) DESC) computes within-country standings directly on the grouped SUM(). Because window functions run after GROUP BY in SQL's logical evaluation order, aggregate expressions like SUM(b.pages) are valid inside OVER(). Alternatively, aggregating in a CTE first makes the ranking step even easier to read.",
  },

  // =========================================================================
  // 8. SUPPLY CHAIN & LOGISTICS TELEMETRY (logistics_supply) — q-365 to q-368
  // =========================================================================
  {
    id: 'q-365',
    title: 'Warehouse Inventory Deficit & Restock Urgency Rank',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'logistics_supply',
    scenario:
      'Supply chain planners need an automated restock priority queue for all inventory items currently below their reorder level.',
    description:
      'For inventory items strictly below reorder_level, compute units_deficit (reorder_level minus quantity_on_hand), stock_coverage_pct (percentage of reorder_level on hand, rounded to 2 decimal places), and urgency_rank (standard competition rank ordered from lowest unrounded stock coverage ratio upward). Return item_name, warehouse_name, supplier_name, units_deficit, stock_coverage_pct, and urgency_rank ordered by urgency_rank ascending.',
    requiredColumns: [
      'item_name',
      'warehouse_name',
      'supplier_name',
      'units_deficit',
      'stock_coverage_pct',
      'urgency_rank',
    ],
    orderMatters: true,
    starterQuery: `-- Inventory Planning SQL: Restock Urgency Priority Queue\nSELECT i.item_name, w.name AS warehouse_name, s.supplier_name\nFROM inventory i\nJOIN warehouses w ON i.warehouse_id = w.warehouse_id\nJOIN suppliers s ON i.supplier_id = s.supplier_id;`,
    solutionQuery: `SELECT
  i.item_name,
  w.name AS warehouse_name,
  s.supplier_name,
  (i.reorder_level - i.quantity_on_hand) AS units_deficit,
  ROUND(i.quantity_on_hand * 100.0 / i.reorder_level, 2) AS stock_coverage_pct,
  RANK() OVER (
    ORDER BY (i.quantity_on_hand * 1.0 / i.reorder_level) ASC
  ) AS urgency_rank
FROM inventory i
JOIN warehouses w ON i.warehouse_id = w.warehouse_id
JOIN suppliers s ON i.supplier_id = s.supplier_id
WHERE i.quantity_on_hand < i.reorder_level
ORDER BY urgency_rank ASC;`,
    hint: "Join inventory, warehouses, and suppliers, filter items below reorder_level, and rank by the unrounded coverage ratio ascending.",
    explanation:
      "Joining inventory with warehouses and suppliers and filtering WHERE i.quantity_on_hand < i.reorder_level narrows the result to depleted SKUs needing restock. Using RANK() OVER (ORDER BY (i.quantity_on_hand * 1.0 / i.reorder_level) ASC) assigns standard competition ranks from lowest relative stock coverage upward while ensuring float division. Ranking by the rounded percentage or using ROW_NUMBER() instead of RANK() is a common mistake that breaks ties inconsistently or alters competition ranking.",
  },
  {
    id: 'q-366',
    title: 'Carrier Transit Time & On-Time Delivery Scorecard',
    difficulty: 'Hard',
    topic: 'Business Analytics',
    databaseId: 'logistics_supply',
    scenario:
      'Freight procurement teams benchmark shipping carriers by their delivery completion rate, average freight cost, and average transit days on delivered shipments.',
    description:
      'Group shipments by carrier to compute total_shipments, delivered_shipments (count with status \'Delivered\'), avg_shipping_cost (rounded to 2 decimal places), and avg_transit_days (average days between ship_date and delivery_date across delivered shipments, rounded to 2 decimal places). Order by delivered_shipments descending and avg_transit_days ascending.',
    requiredColumns: [
      'carrier',
      'total_shipments',
      'delivered_shipments',
      'avg_shipping_cost',
      'avg_transit_days',
    ],
    orderMatters: true,
    starterQuery: `-- Freight Procurement SQL: Carrier Reliability & Transit Scorecard\nSELECT carrier\nFROM shipments\nGROUP BY carrier;`,
    solutionQuery: `SELECT
  carrier,
  COUNT(*) AS total_shipments,
  SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_shipments,
  ROUND(AVG(shipping_cost), 2) AS avg_shipping_cost,
  ROUND(
    AVG(
      CASE
        WHEN delivery_date IS NOT NULL
        THEN julianday(delivery_date) - julianday(ship_date)
      END
    ),
    2
  ) AS avg_transit_days
FROM shipments
GROUP BY carrier
ORDER BY delivered_shipments DESC, avg_transit_days ASC;`,
    hint: "Group shipments by carrier and combine conditional summation and conditional averaging over julianday() differences.",
    explanation:
      "Grouping shipments by carrier allows COUNT(*), SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END), and AVG(shipping_cost) to run alongside a conditional AVG() that computes julianday(delivery_date) - julianday(ship_date) only when delivery_date IS NOT NULL. Returning implicit NULL for non-delivered rows inside AVG(CASE...) is essential so in-transit or delayed rows do not dilute avg_transit_days. Using WHERE delivery_date IS NOT NULL instead would wrongly drop undelivered shipments from total_shipments and avg_shipping_cost.",
  },
  {
    id: 'q-367',
    title: 'Origin Warehouse Freight Spend Share & Shipment Volume',
    difficulty: 'Medium',
    topic: 'Common Table Expressions',
    databaseId: 'logistics_supply',
    scenario:
      'Regional operations directors need to see each warehouse’s outbound shipment count, total freight spend, and percentage share of network-wide freight spend.',
    description:
      'Include every warehouse (even with zero outbound shipments) and compute shipment_count, warehouse_freight_cost (total shipping_cost, defaulting to 0), and network_cost_share_pct (percentage of total network freight cost, rounded to 2 decimal places). Return name as warehouse_name, city, shipment_count, warehouse_freight_cost, and network_cost_share_pct ordered by warehouse_freight_cost descending and warehouse_name ascending.',
    requiredColumns: [
      'warehouse_name',
      'city',
      'shipment_count',
      'warehouse_freight_cost',
      'network_cost_share_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Warehouse Operations SQL: Warehouse Outbound Cost Share\nWITH WarehouseSpend AS (\n  SELECT w.name AS warehouse_name, w.city\n  -- TODO: Aggregate outbound shipment counts and freight spend per warehouse\n  FROM warehouses w\n  LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id\n)\nSELECT * FROM WarehouseSpend;`,
    solutionQuery: `WITH WarehouseSpend AS (
  SELECT
    w.name AS warehouse_name,
    w.city,
    COUNT(s.shipment_id) AS shipment_count,
    COALESCE(SUM(s.shipping_cost), 0) AS warehouse_freight_cost
  FROM warehouses w
  LEFT JOIN shipments s ON w.warehouse_id = s.origin_warehouse_id
  GROUP BY w.warehouse_id, w.name, w.city
)
SELECT
  warehouse_name,
  city,
  shipment_count,
  warehouse_freight_cost,
  ROUND(
    warehouse_freight_cost * 100.0 / SUM(warehouse_freight_cost) OVER (),
    2
  ) AS network_cost_share_pct
FROM WarehouseSpend
ORDER BY warehouse_freight_cost DESC, warehouse_name ASC;`,
    hint: "Left join warehouses to shipments in a CTE to total freight cost per depot, then divide by the unpartitioned window sum.",
    explanation:
      "Inside the WarehouseSpend CTE, a LEFT JOIN from warehouses to shipments on origin_warehouse_id preserves depots with zero outbound freight while COALESCE(SUM(s.shipping_cost), 0) turns NULL totals into 0. The outer query divides each depot's freight cost by SUM(warehouse_freight_cost) OVER () to calculate network_cost_share_pct across all warehouses. Remember to check origin_warehouse_id as the join key and multiply by 100.0 for floating-point percentage accuracy.",
  },
  {
    id: 'q-368',
    title: 'Supplier Inventory Concentration & Reliability Index',
    difficulty: 'Hard',
    topic: 'Window Functions & Ranking',
    databaseId: 'logistics_supply',
    scenario:
      'Global sourcing analysts measure how much total unit inventory is tied to each supplier and rank suppliers by their total stocked units alongside their quality rating.',
    description:
      'Aggregate supplied_skus and total_units_stocked per supplier, plus unit_share_pct (percentage of total stocked units across all suppliers, rounded to 2 decimal places). Return supplier_name, country, rating, supplied_skus, total_units_stocked, and unit_share_pct ordered by total_units_stocked descending and supplier_name ascending.',
    requiredColumns: [
      'supplier_name',
      'country',
      'rating',
      'supplied_skus',
      'total_units_stocked',
      'unit_share_pct',
    ],
    orderMatters: true,
    starterQuery: `-- Supply Chain SQL: Supplier Concentration Share\nSELECT s.supplier_name, s.country, s.rating\nFROM suppliers s\nJOIN inventory i ON s.supplier_id = i.supplier_id;`,
    solutionQuery: `WITH SupplierTotals AS (
  SELECT
    s.supplier_name,
    s.country,
    s.rating,
    COUNT(i.inv_id) AS supplied_skus,
    SUM(i.quantity_on_hand) AS total_units_stocked
  FROM suppliers s
  JOIN inventory i ON s.supplier_id = i.supplier_id
  GROUP BY s.supplier_id, s.supplier_name, s.country, s.rating
)
SELECT
  supplier_name,
  country,
  rating,
  supplied_skus,
  total_units_stocked,
  ROUND(
    total_units_stocked * 100.0 / SUM(total_units_stocked) OVER (),
    2
  ) AS unit_share_pct
FROM SupplierTotals
ORDER BY total_units_stocked DESC, supplier_name ASC;`,
    hint: "Aggregate stocked SKUs and units per supplier in a CTE, then divide each supplier's units by the unpartitioned window sum.",
    explanation:
      "Joining suppliers to inventory and grouping by supplier_id, supplier_name, country, and rating aggregates supplied_skus and total_units_stocked inside a CTE. In the outer query, an unpartitioned SUM(total_units_stocked) OVER () supplies total stocked inventory across all vendors to calculate unit_share_pct in one pass. A common mistake is dividing by SUM(total_units_stocked) without OVER(), which collapses all rows or raises an invalid aggregate error, though a scalar subquery over inventory works as an alternative.",
  },
];
