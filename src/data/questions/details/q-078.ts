import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-078",
  "description": "Find customer IDs who have placed more than 1 order.",
  "requiredColumns": [
    "customer_id",
    "order_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Order Frequency\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: customer_id, order_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;",
  "hint": "Group orders by customer_id, count orders per group, and keep customers with more than one order.",
  "explanation": "Grouping the orders table by customer_id calculates each customer's order_count via COUNT(*), and HAVING COUNT(*) > 1 isolates repeat customers with at least two orders. Filtering COUNT(*) in WHERE triggers an aggregate-in-WHERE error because row counts per customer only exist after grouping. Alternatively, you could filter in an outer query over a CTE or use EXISTS with a self-join to detect a second distinct order_id."
};

export default detail;
