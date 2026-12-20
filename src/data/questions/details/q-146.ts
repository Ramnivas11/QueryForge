import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-146",
  "description": "Using a CTE, find the max salary per department, then return the employee names who earn that max salary.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary",
    "dept_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Earner per Department CTE\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, salary, dept_id\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH MaxSalaries AS (SELECT dept_id, MAX(salary) AS max_sal FROM employees GROUP BY dept_id) SELECT e.first_name, e.last_name, e.salary, e.dept_id FROM employees e JOIN MaxSalaries ms ON e.dept_id = ms.dept_id AND e.salary = ms.max_sal;",
  "hint": "Compute the maximum salary per department in a CTE, then join back to employees on both dept_id and salary.",
  "explanation": "First, a CTE groups employees by dept_id to find MAX(salary) per department, resolving the group-wise maximum separately from employee attributes. Joining employees back to that CTE on both dept_id and matching salary retrieves the full employee rows for top earners—including ties if two employees share the maximum pay. Joining solely on salary without dept_id is a common bug that pulls lower-paid employees from another department if their salary matches a smaller department's max."
};

export default detail;
