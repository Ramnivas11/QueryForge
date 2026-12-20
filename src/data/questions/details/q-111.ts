import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-111",
  "description": "Find project names that currently have no staff allocated to them.",
  "requiredColumns": [
    "project_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Projects with No Assigned Employees\n-- Database: Corporate HR & Projects | Target Table(s): projects, employee_projects\n-- Required Output Columns: project_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT p.project_name FROM projects p LEFT JOIN employee_projects ep ON p.project_id = ep.project_id WHERE ep.emp_id IS NULL;",
  "hint": "LEFT JOIN projects to employee_projects and keep only projects with no matching assignment row.",
  "explanation": "A LEFT JOIN from projects to employee_projects preserves unassigned projects with NULL junction columns, allowing WHERE ep.emp_id IS NULL to pinpoint initiatives without allocated staff. Using a LEFT JOIN anti-join is often faster and safer against NULL edge cases than NOT IN subqueries. A common alternative is a correlated NOT EXISTS subquery checking employee_projects for matching project_id rows."
};

export default detail;
