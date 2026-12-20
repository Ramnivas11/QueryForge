import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-113",
  "description": "Find customers who have never placed any orders.",
  "requiredColumns": [
    "customer_id",
    "first_name",
    "last_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers Who Never Placed an Order\n-- Database: E-Commerce Marketplace | Target Table(s): customers, orders\n-- Required Output Columns: customer_id, first_name, last_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.customer_id, c.first_name, c.last_name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;",
  "hint": "Left join customers to orders and filter for rows where the order key is missing.",
  "explanation": "An outer anti-join using LEFT JOIN from customers to orders retains every customer row and attaches NULLs to order columns when no matching order exists. Filtering WHERE o.order_id IS NULL then isolates registered customers who have zero orders. A common mistake is using an INNER JOIN or filtering with = NULL instead of IS NULL; alternatively, a correlated NOT EXISTS subquery achieves the same result without relying on NULL-padding."
};

export default detail;
