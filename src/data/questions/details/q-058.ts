import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-058",
  "description": "Count how many employees are currently Active.",
  "requiredColumns": [
    "active_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Count of Active Staff\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: active_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT COUNT(*) AS active_count FROM employees WHERE status = 'Active';",
  "hint": "Filter employees to Active status and count the matching rows.",
  "explanation": "Applying COUNT(*) alongside WHERE status = 'Active' counts all active employee rows in a single pass and aliases the result as active_count. Unlike COUNT(column), COUNT(*) counts every row passing the WHERE clause regardless of NULL fields in optional columns like manager_id. Forgetting the status filter returns the total headcount including inactive employees."
};

export default detail;
