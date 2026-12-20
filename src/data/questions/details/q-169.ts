import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-169",
  "description": "Display professor name and tenure_status: 'Tenured' if tenure = 1, else 'Untenured'.",
  "requiredColumns": [
    "name",
    "tenure_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Professor Tenure Label\n-- Database: Academic University | Target Table(s): professors\n-- Required Output Columns: name, tenure_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, CASE WHEN tenure = 1 THEN 'Tenured' ELSE 'Untenured' END AS tenure_status FROM professors;",
  "hint": "Translate the numeric tenure flag into readable text labels with a CASE expression.",
  "explanation": "Using CASE WHEN tenure = 1 THEN 'Tenured' ELSE 'Untenured' END converts a stored integer boolean flag into presentation-ready strings directly in SQL. Mapping flags inside the query keeps downstream reports consistent without duplicating display logic in application code. Note that if tenure could ever be NULL, adding an explicit WHEN tenure = 0 branch or COALESCE prevents NULLs from falling silently into 'Untenured'."
};

export default detail;
