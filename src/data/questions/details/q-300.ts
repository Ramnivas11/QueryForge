import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-300",
  "description": "Calculate Customer Lifetime Value (total spent on completed orders) for each customer, ordered by ltv descending.",
  "requiredColumns": [
    "customer_id",
    "customer_name",
    "ltv"
  ],
  "orderMatters": true,
  "orderBy": [
    "ltv"
  ],
  "starterQuery": "-- Problem: Customer Lifetime Value (LTV) Top Customers\n-- Database: E-Commerce Marketplace | Target Table(s): customers, orders\n-- Required Output Columns: customer_id, customer_name, ltv\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.customer_id, (c.first_name || ' ' || c.last_name) AS customer_name, SUM(o.total_amount) AS ltv FROM customers c JOIN orders o ON c.customer_id = o.customer_id WHERE o.status = 'Completed' GROUP BY c.customer_id, customer_name ORDER BY ltv DESC;",
  "hint": "Join customers to completed orders, aggregate total_amount per customer, and sort highest first.",
  "explanation": "Joining customers and orders on customer_id with a WHERE filter for 'Completed' orders ensures cancelled or pending orders do not inflate Customer Lifetime Value. Grouping by customer_id and concatenating first_name and last_name aggregates SUM(o.total_amount) into ltv, sorted descending. A common pitfall is summing across all order statuses, or using a LEFT JOIN and then filtering o.status in WHERE without handling NULLs if zero-spend customers were also expected."
};

export default detail;
