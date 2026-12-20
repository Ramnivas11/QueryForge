import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-268",
  "description": "For each customer ordered by order_date ascending, find their previous order_date as prev_order_date. Return customer_id, order_id, order_date, and prev_order_date.",
  "requiredColumns": [
    "customer_id",
    "order_id",
    "order_date",
    "prev_order_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "customer_id",
    "order_date"
  ],
  "starterQuery": "-- Problem: Time Between Consecutive Orders per Customer\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: customer_id, order_id, order_date, prev_order_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id, order_id, order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS prev_order_date FROM orders ORDER BY customer_id, order_date;",
  "hint": "Look back one row per customer_id ordered by order_date using a window offset function.",
  "explanation": "Applying LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) returns each customer's immediately preceding order date alongside the current order. Partitioning by customer_id ensures each customer's first order reports NULL for prev_order_date instead of leaking another customer's timestamp. Forgetting the final ORDER BY in the outer query or omitting PARTITION BY are the most common bugs when inspecting inter-order intervals."
};

export default detail;
