import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-128",
  "description": "Find the employees who work in the department with the single highest budget.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees in Top Funded Department\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: first_name, last_name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, salary FROM employees WHERE dept_id = (SELECT dept_id FROM departments ORDER BY budget DESC LIMIT 1);",
  "hint": "Find the dept_id of the highest-budget department with a scalar subquery, then filter employees by that department.",
  "explanation": "A scalar subquery orders departments by budget descending with LIMIT 1 to return the single top-funded dept_id, which feeds the outer WHERE dept_id = (...) filter on employees. Because the scalar subquery returns one value, an equality operator works cleanly without needing a join. A common mistake is returning multiple columns from the subquery or omitting LIMIT 1; if tied top budgets should all qualify, use IN with a MAX(budget) filter instead."
};

export default detail;
