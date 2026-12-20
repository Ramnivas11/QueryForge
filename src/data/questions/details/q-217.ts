import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-217",
  "description": "Find order_id, order_date, and total_amount for orders placed on or before '2023-05-31'.",
  "requiredColumns": [
    "order_id",
    "order_date",
    "total_amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Recent Orders in First Half of Year\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_id, order_date, total_amount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT order_id, order_date, total_amount FROM orders WHERE order_date <= '2023-05-31';",
  "hint": "Compare order_date directly against the ISO date cutoff '2023-05-31' using <=.",
  "explanation": "Because order_date is stored in ISO 8601 format (YYYY-MM-DD), standard lexicographical comparison with <= '2023-05-31' accurately filters all orders on or before May 31, 2023. Be careful when comparing date-time strings that include time components against bare YYYY-MM-DD bounds, since '2023-05-31 10:00:00' sorts after '2023-05-31'—using date(order_date) <= '2023-05-31' is a safer alternative when timestamps are present."
};

export default detail;
