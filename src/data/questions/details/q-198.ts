import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-198",
  "description": "Return dept_id and each department name converted to all uppercase letters as upper_name.",
  "requiredColumns": [
    "dept_id",
    "upper_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Uppercase Department Names\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: dept_id, upper_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, UPPER(dept_name) AS upper_name FROM departments;",
  "hint": "Apply SQLite's uppercase string function to dept_name.",
  "explanation": "Calling UPPER(dept_name) transforms every department name to uppercase ASCII letters while keeping dept_id unchanged. Using UPPER() or LOWER() is also helpful when normalizing inconsistent casing before grouping or joining, though here it formats the projected upper_name column directly."
};

export default detail;
