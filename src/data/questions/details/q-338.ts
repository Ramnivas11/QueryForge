import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-338",
  "description": "For all Completed orders, find each customer's immediately preceding completed order_date as prev_order_date and compute whole elapsed days between them as days_since_prev_order. Return only repeat orders where a previous order exists, ordered by customer_id ascending and order_date ascending.",
  "requiredColumns": [
    "customer_id",
    "order_id",
    "order_date",
    "prev_order_date",
    "days_since_prev_order"
  ],
  "orderMatters": true,
  "orderBy": [
    "customer_id",
    "order_date"
  ],
  "starterQuery": "-- E-Commerce Retention SQL: Days Between Repeat Orders\nWITH CompletedOrders AS (\n  SELECT customer_id, order_id, order_date\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT * FROM CompletedOrders;",
  "solutionQuery": "WITH OrderIntervals AS (\n  SELECT\n    customer_id,\n    order_id,\n    order_date,\n    LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS prev_order_date\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT\n  customer_id,\n  order_id,\n  order_date,\n  prev_order_date,\n  CAST(julianday(order_date) - julianday(prev_order_date) AS INTEGER) AS days_since_prev_order\nFROM OrderIntervals\nWHERE prev_order_date IS NOT NULL\nORDER BY customer_id ASC, order_date ASC;",
  "hint": "Filter to Completed orders, use a window offset function per customer ordered by order_date, and compute day deltas with julianday().",
  "explanation": "Filtering orders to status = 'Completed' inside a CTE lets LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC) attach each customer's previous completed order date to the current row. The outer query keeps rows where prev_order_date IS NOT NULL and casts the julianday() difference to INTEGER for days_since_prev_order. Applying the status filter after computing LAG() is a common mistake that lets cancelled orders sit in prev_order_date.",
  "scenario": "Lifecycle Marketing wants to measure repeat purchase velocity by calculating the exact number of elapsed days between consecutive Completed orders for each customer."
};

export default detail;
