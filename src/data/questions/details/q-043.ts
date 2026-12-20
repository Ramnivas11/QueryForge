import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-043",
  "description": "List the top 4 largest orders by total_amount in descending order.",
  "requiredColumns": [
    "order_id",
    "customer_id",
    "total_amount"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_amount"
  ],
  "starterQuery": "-- Problem: Largest Customer Orders\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_id, customer_id, total_amount\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT order_id, customer_id, total_amount FROM orders ORDER BY total_amount DESC LIMIT 4;",
  "hint": "Order orders by total_amount descending and cap the result to 4 rows.",
  "explanation": "Sorting the orders table with ORDER BY total_amount DESC LIMIT 4 returns the four highest-value orders alongside order_id, customer_id, and total_amount. Note that no status filter was requested, so filtering to Completed orders by assumption would skew the top four. Keep DESC explicit so smallest orders are not returned."
};

export default detail;
