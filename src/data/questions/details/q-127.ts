import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-127",
  "description": "Find first_name, last_name, and salary of employees who earn strictly more than the average salary of their own department.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees Earning Above Department Average\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name, e.last_name, e.salary FROM employees e WHERE e.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id);",
  "hint": "Compare each employee's salary against a correlated subquery computing the average salary for that employee's department.",
  "explanation": "A correlated subquery inside the WHERE clause computes AVG(e2.salary) for the outer employee's specific e.dept_id on each row, allowing direct comparison against departmental peers. Using distinct table aliases (e and e2) prevents the inner query from referencing the wrong scope and collapsing the correlation into a global average. Alternatively, a CTE with AVG(salary) OVER (PARTITION BY dept_id) solves this in a single pass with window functions."
};

export default detail;
