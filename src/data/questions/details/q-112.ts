import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-112",
  "description": "List customer full name and their total spend on Completed orders. If a customer has no completed orders, show 0 or NULL.",
  "requiredColumns": [
    "customer_name",
    "total_spent"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: All Customers and Their Total Spend\n-- Database: E-Commerce Marketplace | Target Table(s): customers, orders\n-- Required Output Columns: customer_name, total_spent\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.first_name || ' ' || c.last_name AS customer_name, SUM(o.total_amount) AS total_spent FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'Completed' GROUP BY c.customer_id, customer_name;",
  "hint": "LEFT JOIN customers to orders while putting the Completed status condition inside the ON clause instead of WHERE.",
  "explanation": "Placing o.status = 'Completed' inside the LEFT JOIN ON clause filters order rows before joining, ensuring customers with only cancelled or zero orders still appear in the output with NULL (or 0) total_spent. Moving o.status = 'Completed' into the WHERE clause is a frequent mistake that discards unmatched rows where o.status is NULL, turning the outer join into an inner join. Wrapping SUM(o.total_amount) in COALESCE(..., 0) is an alternative if zeros are preferred over NULLs."
};

export default detail;
