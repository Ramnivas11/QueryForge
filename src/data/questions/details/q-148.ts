import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-148",
  "description": "Using a CTE named CustStats, compute total spend and order count per customer, and list customer_id, order_count, and total_spend for customers with > 1 order.",
  "requiredColumns": [
    "customer_id",
    "order_count",
    "total_spend"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Order Metrics CTE\n-- Database: E-Commerce Marketplace | Target Table(s): customers, orders\n-- Required Output Columns: customer_id, order_count, total_spend\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH CustStats AS (SELECT customer_id, COUNT(*) AS order_count, SUM(total_amount) AS total_spend FROM orders GROUP BY customer_id) SELECT customer_id, order_count, total_spend FROM CustStats WHERE order_count > 1;",
  "hint": "Aggregate order_count and total_spend per customer inside a CustStats CTE, then filter order_count in the outer WHERE clause.",
  "explanation": "Encapsulating GROUP BY customer_id inside the CustStats CTE lets the outer query filter order_count > 1 with a straightforward WHERE clause instead of repeating COUNT(*) inside HAVING. Separating aggregation from downstream filtering makes multi-metric queries easier to read and extend. You could write this without a CTE using HAVING COUNT(*) > 1, though the CTE pattern shines when later steps reuse the aggregated columns."
};

export default detail;
