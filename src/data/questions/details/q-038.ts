import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-038",
  "description": "List the 5 most recently hired employees, ordered by hire_date descending.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "hire_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "hire_date"
  ],
  "starterQuery": "-- Problem: Most Recent Hires\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, hire_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, hire_date FROM employees ORDER BY hire_date DESC LIMIT 5;",
  "hint": "Order employees chronologically newest-first on hire_date and limit to 5 rows.",
  "explanation": "Because hire_date is stored in ISO 8601 format (YYYY-MM-DD), ORDER BY hire_date DESC places the most recent hires at the top before LIMIT 5 truncates the result set. Omitting DESC sorts oldest hires first. Using LIMIT without ORDER BY returns five arbitrary rows rather than the latest five."
};

export default detail;
