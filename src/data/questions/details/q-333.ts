import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-333",
  "description": "Write a query returning dept_name, first_name, last_name, salary, and salary_rank for active employees earning one of the top 2 unique salaries in their department (assigning identical ranks to ties without skipping rank numbers). Order by dept_name ascending, salary_rank ascending, and last_name ascending.",
  "requiredColumns": [
    "dept_name",
    "first_name",
    "last_name",
    "salary",
    "salary_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "dept_name",
    "salary_rank",
    "last_name"
  ],
  "starterQuery": "-- Corporate HR SQL: Department Top 2 Unique Salaries\nWITH RankedSalaries AS (\n  SELECT\n    d.dept_name, e.first_name, e.last_name, e.salary\n    -- TODO: Compute salary_rank per department\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.dept_id\n  WHERE e.status = 'Active'\n)\nSELECT * FROM RankedSalaries;",
  "solutionQuery": "WITH RankedSalaries AS (\n  SELECT\n    d.dept_name,\n    e.first_name,\n    e.last_name,\n    e.salary,\n    DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS salary_rank\n  FROM employees e\n  JOIN departments d ON e.dept_id = d.dept_id\n  WHERE e.status = 'Active'\n)\nSELECT dept_name, first_name, last_name, salary, salary_rank\nFROM RankedSalaries\nWHERE salary_rank <= 2\nORDER BY dept_name ASC, salary_rank ASC, last_name ASC;",
  "hint": "Join active employees with departments, apply a gapless window ranking function per department, and filter to the top two ranks.",
  "explanation": "This query joins employees and departments filtered to active staff, then applies DENSE_RANK() partitioned by e.dept_id and ordered by e.salary descending inside a CTE so tied earners share a rank without gaps. Filtering the outer query for salary_rank <= 2 returns every active employee in each department's top two unique salary tiers. Using ROW_NUMBER() instead of DENSE_RANK() would drop tied earners, and filtering on e.status after ranking in the outer query would alter the department tiers.",
  "scenario": "People Analytics is auditing executive compensation compression across business units. Management wants to identify employees who earn one of the top 2 highest unique salaries within their respective department.",
  "constraints": [
    "Only include employees where status = 'Active'.",
    "Use DENSE_RANK() so tied salaries share a rank without skipping subsequent rank numbers.",
    "Order output by dept_name ASC, salary_rank ASC, last_name ASC."
  ]
};

export default detail;
