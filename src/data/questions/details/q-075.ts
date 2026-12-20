import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-075",
  "description": "Find department IDs that employ strictly more than 3 staff members.",
  "requiredColumns": [
    "dept_id",
    "headcount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Departments with More than 3 Employees\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: dept_id, headcount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT dept_id, COUNT(*) AS headcount FROM employees GROUP BY dept_id HAVING COUNT(*) > 3;",
  "hint": "Group employees by department and apply a post-aggregation group filter for counts above 3.",
  "explanation": "This query groups employees by dept_id, counts rows per group with COUNT(*), and uses HAVING COUNT(*) > 3 to retain only departments with more than three employees. Because WHERE runs before GROUP BY, group-level conditions on aggregate results must go in HAVING. A common alternative for filtering aggregates is wrapping the GROUP BY query in a CTE and filtering headcount > 3 in an outer WHERE clause."
};

export default detail;
