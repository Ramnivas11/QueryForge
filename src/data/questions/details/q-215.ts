import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-215",
  "description": "Extract the two-digit calendar month (e.g. '01'..'12') from order_date as order_month, and count orders per month as num_orders.",
  "requiredColumns": [
    "order_month",
    "num_orders"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Orders by Calendar Month\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: order_month, num_orders\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT strftime('%m', order_date) AS order_month, COUNT(*) AS num_orders FROM orders GROUP BY order_month;",
  "hint": "Extract the two-digit month from order_date with strftime() and group by the extracted month.",
  "explanation": "SQLite's strftime('%m', order_date) extracts the zero-padded two-digit month string ('01' through '12'), enabling GROUP BY order_month with COUNT(*) to aggregate seasonal order volume. Note that grouping solely by '%m' merges the same calendar month across different years, whereas '%Y-%m' keeps years distinct. Using non-SQLite functions like MONTH() or EXTRACT() fails in SQLite."
};

export default detail;
