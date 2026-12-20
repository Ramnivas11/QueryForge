import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-335",
  "description": "Include every department (even those with zero active employees) and calculate active_headcount, dept_payroll (sum of active salaries, defaulting to 0), budget, and budget_utilization_pct (percentage of budget consumed by dept_payroll, rounded to 2 decimal places). Order by budget_utilization_pct descending and dept_name ascending.",
  "requiredColumns": [
    "dept_name",
    "active_headcount",
    "dept_payroll",
    "budget",
    "budget_utilization_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "budget_utilization_pct",
    "dept_name"
  ],
  "starterQuery": "-- Workforce Finance SQL: Department Budget Utilization\nSELECT\n  d.dept_name\n  -- TODO: compute active_headcount, dept_payroll, and budget_utilization_pct\nFROM departments d;",
  "solutionQuery": "SELECT\n  d.dept_name,\n  COUNT(e.emp_id) AS active_headcount,\n  COALESCE(SUM(e.salary), 0) AS dept_payroll,\n  d.budget,\n  ROUND(COALESCE(SUM(e.salary), 0) * 100.0 / d.budget, 2) AS budget_utilization_pct\nFROM departments d\nLEFT JOIN employees e ON d.dept_id = e.dept_id AND e.status = 'Active'\nGROUP BY d.dept_id, d.dept_name, d.budget\nORDER BY budget_utilization_pct DESC, d.dept_name ASC;",
  "hint": "Left join departments to employees with the Active filter inside the ON clause, then wrap summed salaries in COALESCE().",
  "explanation": "Placing e.status = 'Active' directly inside the LEFT JOIN ON clause filters employees before joining, so departments with zero active staff stay in the result with 0 headcount and 0 dept_payroll via COALESCE(SUM(e.salary), 0). Moving e.status = 'Active' into WHERE is a common error that turns the outer join into an inner join and drops empty departments. Grouping by d.dept_id, d.dept_name, and d.budget keeps budget valid alongside aggregates.",
  "scenario": "Finance and HR leadership need a breakdown of how much of each department’s annual budget is consumed by active employee base salaries."
};

export default detail;
