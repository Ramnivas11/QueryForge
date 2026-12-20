import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-319",
  "description": "Find the 3rd highest distinct salary without using LIMIT or OFFSET in the filter logic (find a salary where exactly 2 distinct salaries are strictly greater).",
  "requiredColumns": [
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Nth Highest Salary without LIMIT\n-- Database: Corporate HR & Projects | Target Table(s): employees, salaries\n-- Required Output Columns: salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e1.salary FROM employees e1 WHERE 2 = (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary) LIMIT 1;",
  "hint": "Compare each employee salary against a correlated subquery that counts how many distinct salaries are strictly higher.",
  "explanation": "This query uses a correlated subquery in the WHERE clause to count how many distinct salaries in employees exceed the outer row's salary, matching rows where that count equals 2 (meaning it is the 3rd highest distinct value). Adding LIMIT 1 ensures only one row is returned if multiple employees tie for that salary tier. A common pitfall is omitting DISTINCT inside the inner COUNT(), which counts tied employees separately and shifts ranks; in modern SQLite, DENSE_RANK() in a CTE achieves the same result in a single scan."
};

export default detail;
