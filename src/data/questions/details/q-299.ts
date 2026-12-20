import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-299",
  "description": "Calculate the Average Order Value (total revenue divided by order count) across Completed orders, rounded to 2 decimal places as aov.",
  "requiredColumns": [
    "aov"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Order Value (AOV)\n-- Database: E-Commerce Marketplace | Target Table(s): orders\n-- Required Output Columns: aov\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT ROUND(SUM(total_amount) / COUNT(*), 2) AS aov FROM orders WHERE status = 'Completed';",
  "hint": "Filter orders to Completed status, then divide total revenue by order count and round to 2 decimal places.",
  "explanation": "Filtering WHERE status = 'Completed' restricts revenue and order counts strictly to settled sales before ROUND(SUM(total_amount) / COUNT(*), 2) computes Average Order Value. Using AVG(total_amount) directly yields the same result as SUM(total_amount) / COUNT(*) when total_amount has no NULLs, whereas SUM() / COUNT(*) handles nullable totals explicitly if combined with COUNT(*). Omitting the Completed filter inflates or skews AOV with cancelled orders."
};

export default detail;
