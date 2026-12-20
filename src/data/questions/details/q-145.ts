import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-145",
  "description": "Use a CTE named DeptPay to calculate total payroll per department, then join with departments to display dept_name and total_payroll.",
  "requiredColumns": [
    "dept_name",
    "total_payroll"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Department Payroll CTE\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: dept_name, total_payroll\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH DeptPay AS (SELECT dept_id, SUM(salary) AS total_payroll FROM employees GROUP BY dept_id) SELECT d.dept_name, dp.total_payroll FROM departments d JOIN DeptPay dp ON d.dept_id = dp.dept_id;",
  "hint": "Compute summed salary per dept_id inside a CTE named DeptPay, then join it with departments.",
  "explanation": "Defining a CTE named DeptPay isolates the GROUP BY dept_id aggregation over employees before the main query joins DeptPay to departments on dept_id to look up dept_name. Pre-aggregating inside a CTE keeps the outer join 1-to-1 and avoids grouping by extra department metadata columns. Note that an INNER JOIN omits departments without employees; switching to LEFT JOIN with COALESCE would include zero-payroll departments."
};

export default detail;
