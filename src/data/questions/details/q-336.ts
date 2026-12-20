import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-336",
  "description": "Find all active employees whose salary is strictly greater than the average salary of active employees in their own department. Return first_name, last_name, dept_id, salary, and dept_avg_salary (rounded to 2 decimal places). Order by salary descending and last_name ascending.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "dept_id",
    "salary",
    "dept_avg_salary"
  ],
  "orderMatters": true,
  "orderBy": [
    "salary",
    "last_name"
  ],
  "starterQuery": "-- Compensation Benchmark SQL: Above Department Average Earners\nWITH DeptBenchmarks AS (\n  SELECT\n    first_name, last_name, dept_id, salary\n    -- TODO: Compute departmental average salary benchmark\n  FROM employees\n  WHERE status = 'Active'\n)\nSELECT * FROM DeptBenchmarks;",
  "solutionQuery": "WITH DeptBenchmarks AS (\n  SELECT\n    first_name,\n    last_name,\n    dept_id,\n    salary,\n    ROUND(AVG(salary) OVER (PARTITION BY dept_id), 2) AS dept_avg_salary\n  FROM employees\n  WHERE status = 'Active'\n)\nSELECT\n  first_name,\n  last_name,\n  dept_id,\n  salary,\n  dept_avg_salary\nFROM DeptBenchmarks\nWHERE salary > dept_avg_salary\nORDER BY salary DESC, last_name ASC;",
  "hint": "Compute each department's active average salary via a window function in a CTE, then filter employees earning above it.",
  "explanation": "Using AVG(salary) OVER (PARTITION BY dept_id) inside a CTE computes each department's active average salary directly alongside every active employee row without collapsing row-level detail. The outer query filters WHERE salary > dept_avg_salary and sorts by salary descending and last_name ascending. Note that rounding dept_avg_salary inside the CTE compares salary against the rounded two-decimal figure; an alternative is joining against a grouped department-average subquery, which produces identical results when active status is filtered first.",
  "scenario": "Executive compensation analysts want to identify high-performing individual contributors or leads whose base salary exceeds their department’s average salary."
};

export default detail;
