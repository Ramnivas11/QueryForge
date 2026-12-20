import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-061",
  "description": "Calculate total revenue generated from all Completed orders.",
  "requiredColumns": [
    "gross_revenue"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Gross Revenue from Orders\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: gross_revenue\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(total_amount) AS gross_revenue FROM orders WHERE status = 'Completed';",
  "hint": "Filter orders by Completed status and sum total_amount.",
  "explanation": "Filtering WHERE status = 'Completed' before computing SUM(total_amount) aggregates total cleared revenue as gross_revenue. Including pending or cancelled orders by omitting the WHERE filter is a frequent reporting error that overstates realized sales."
};

export default detail;
