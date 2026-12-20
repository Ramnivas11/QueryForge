import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-095",
  "description": "Retrieve order_id, order_date, customer full name, and total_amount for all orders.",
  "requiredColumns": [
    "order_id",
    "order_date",
    "customer_name",
    "total_amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Orders with Customer Details\n-- Database: E-Commerce Marketplace | Target Table(s): customers, orders\n-- Required Output Columns: order_id, order_date, customer_name, total_amount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT o.order_id, o.order_date, c.first_name || ' ' || c.last_name AS customer_name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.customer_id;",
  "hint": "Combine orders and customers on customer_id and concatenate each customer's first and last name.",
  "explanation": "An INNER JOIN between orders and customers on customer_id enriches each order header with the buyer's name from the dimension table. Using SQLite's || string concatenation operator combines first_name and last_name with a separating space into customer_name. A common mistake is forgetting to alias ambiguous columns or concatenating without a space separator, while CONCAT() is not supported natively in SQLite."
};

export default detail;
