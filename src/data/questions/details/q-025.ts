import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-025",
  "description": "Find order_id, order_date, and total_amount for Completed orders with total_amount greater than $1,000.",
  "requiredColumns": [
    "order_id",
    "order_date",
    "total_amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Completed Orders Above 1000\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_id, order_date, total_amount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT order_id, order_date, total_amount FROM orders WHERE status = 'Completed' AND total_amount > 1000;",
  "hint": "Join the status equality check and total_amount threshold with AND in WHERE.",
  "explanation": "Combining WHERE status = 'Completed' AND total_amount > 1000 filters orders to settled high-value sales exceeding $1,000 while returning order_id, order_date, and total_amount. Using >= 1000 instead of > 1000 or swapping AND for OR are common errors that distort financial filters."
};

export default detail;
