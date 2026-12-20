import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-267",
  "description": "Calculate a running total of total_amount ordered by order_date and order_id ascending as cumulative_revenue. Return order_id, order_date, total_amount, and cumulative_revenue.",
  "requiredColumns": [
    "order_id",
    "order_date",
    "total_amount",
    "cumulative_revenue"
  ],
  "orderMatters": true,
  "orderBy": [
    "order_date",
    "order_id"
  ],
  "starterQuery": "-- Problem: Running Total Order Revenue\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_id, order_date, total_amount, cumulative_revenue\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT order_id, order_date, total_amount, SUM(total_amount) OVER (ORDER BY order_date, order_id) AS cumulative_revenue FROM orders ORDER BY order_date, order_id;",
  "hint": "Compute a running SUM() window of total_amount ordered by both order_date and order_id ascending.",
  "explanation": "Using SUM(total_amount) OVER (ORDER BY order_date, order_id) accumulates order revenue chronologically while using order_id as a unique tie-breaker for same-day orders. Including order_id inside OVER(ORDER BY ...) avoids grouping same-date orders into an identical running total step under the default RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW frame. Sorting the outer query by the exact same keys keeps output rows aligned with cumulative_revenue."
};

export default detail;
