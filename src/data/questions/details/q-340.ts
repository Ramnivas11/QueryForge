import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-340",
  "description": "For all Completed orders, return customer_id, order_id, order_date, total_amount, and running_ltv (each customer's cumulative spend ordered chronologically by order_date and order_id ascending). Order by customer_id ascending and order_date ascending.",
  "requiredColumns": [
    "customer_id",
    "order_id",
    "order_date",
    "total_amount",
    "running_ltv"
  ],
  "orderMatters": true,
  "orderBy": [
    "customer_id",
    "order_date"
  ],
  "starterQuery": "-- Customer Analytics SQL: Running Customer LTV\nSELECT customer_id, order_id, order_date, total_amount\nFROM orders\nWHERE status = 'Completed';",
  "solutionQuery": "SELECT\n  customer_id,\n  order_id,\n  order_date,\n  total_amount,\n  SUM(total_amount) OVER (\n    PARTITION BY customer_id\n    ORDER BY order_date ASC, order_id ASC\n  ) AS running_ltv\nFROM orders\nWHERE status = 'Completed'\nORDER BY customer_id ASC, order_date ASC;",
  "hint": "Filter for Completed orders and use a partitioned cumulative SUM() window ordered by order_date and order_id.",
  "explanation": "Filtering WHERE status = 'Completed' restricts cumulative spend to fulfilled orders before SUM(total_amount) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) computes each customer's running lifetime value. Partitioning by customer_id resets the running sum for each buyer, and including order_id breaks ties cleanly on same-day orders. Omitting order_id from OVER(ORDER BY ...) causes same-day orders to share identical stepped sums under SQLite's default RANGE frame.",
  "scenario": "Data Science wants to track how each customer’s cumulative lifetime value (LTV) builds up over each Completed order."
};

export default detail;
