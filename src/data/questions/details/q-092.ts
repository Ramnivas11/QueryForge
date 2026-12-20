import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-092",
  "description": "List employee first name, last name, project name, and hours allocated by joining employees, employee_projects, and projects.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "project_name",
    "hours_allocated"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees and Their Assigned Projects\n-- Database: Corporate HR & Projects | Target Table(s): employees, projects, employee_projects\n-- Required Output Columns: first_name, last_name, project_name, hours_allocated\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name, e.last_name, p.project_name, ep.hours_allocated FROM employees e INNER JOIN employee_projects ep ON e.emp_id = ep.emp_id INNER JOIN projects p ON ep.project_id = p.project_id;",
  "hint": "Join employees to projects through the employee_projects junction table on matching IDs.",
  "explanation": "Because employees and projects share a many-to-many relationship, an associative junction table (employee_projects) sits between them and requires two consecutive INNER JOIN steps: employees to employee_projects on emp_id, and employee_projects to projects on project_id. Selecting columns from all three tables surfaces staff names alongside project names and allocated hours. A frequent mistake is omitting one of the join conditions, which creates a Cartesian product, or trying to join employees directly to projects without the junction table."
};

export default detail;
