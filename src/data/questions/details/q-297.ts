import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-297",
  "description": "Calculate the percentage of each department budget consumed by active employee payroll, rounded to 2 decimal places as budget_used_pct. Return dept_name and budget_used_pct.",
  "requiredColumns": [
    "dept_name",
    "budget_used_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Department Budget Utilization Ratio\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: dept_name, budget_used_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT d.dept_name, ROUND((SUM(e.salary) / d.budget) * 100, 2) AS budget_used_pct FROM departments d JOIN employees e ON d.dept_id = e.dept_id WHERE e.status = 'Active' GROUP BY d.dept_id, d.dept_name, d.budget;",
  "hint": "Join departments with active employees, group by department, and express total payroll as a percentage of d.budget.",
  "explanation": "Joining departments to employees filtered by status = 'Active' lets SUM(e.salary) compute active payroll per department before dividing by d.budget and multiplying by 100. Grouping by d.dept_id, d.dept_name, and d.budget keeps the non-aggregated budget column valid in GROUP BY while ROUND(..., 2) formats the percentage. Watch out for filtering status in the wrong place if you switch to a LEFT JOIN, or dividing integers without floating-point arithmetic in other columns."
};

export default detail;
