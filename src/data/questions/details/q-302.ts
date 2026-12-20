import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-302",
  "description": "Calculate the percentage of all orders with status 'Cancelled', rounded to 2 decimal places as cancellation_rate.",
  "requiredColumns": [
    "cancellation_rate"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Order Cancellation Rate Percentage\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: cancellation_rate\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT ROUND((SUM(CASE WHEN status = 'Cancelled' THEN 1.0 ELSE 0.0 END) / COUNT(*)) * 100, 2) AS cancellation_rate FROM orders;",
  "hint": "Use conditional summation over floating-point values divided by total row count to compute the percentage.",
  "explanation": "Conditional aggregation inside SUM(CASE WHEN status = 'Cancelled' THEN 1.0 ELSE 0.0 END) counts cancelled orders as a floating-point value, which is divided by COUNT(*) and multiplied by 100 to get cancellation_rate. Using 1.0 instead of integer 1 avoids SQLite integer division truncating the ratio to 0 before multiplying by 100. An alternative is AVG(CASE WHEN status = 'Cancelled' THEN 100.0 ELSE 0.0 END), which yields the same percentage concisely."
};

export default detail;
