import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-282",
  "description": "Identify any last_name values shared by multiple employees.",
  "requiredColumns": [
    "last_name",
    "num_employees"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Find Duplicate Employee Last Names\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: last_name, num_employees\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT last_name, COUNT(*) AS num_employees FROM employees GROUP BY last_name HAVING COUNT(*) > 1;",
  "hint": "Group employees by last_name and filter for groups with a row count greater than 1.",
  "explanation": "Grouping employees by last_name aggregates duplicate surnames via COUNT(*) so HAVING COUNT(*) > 1 surfaces every last_name shared by two or more staff members. Remember that WHERE cannot filter aggregated counts directly because row grouping happens afterward. Adding an extra column like first_name to SELECT or GROUP BY breaks surname-level duplicate detection."
};

export default detail;
