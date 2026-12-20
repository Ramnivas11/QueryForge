import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-091",
  "description": "Select employee first name, last name, salary, and their department name using an INNER JOIN.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary",
    "dept_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees with Department Names\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: first_name, last_name, salary, dept_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name, e.last_name, e.salary, d.dept_name FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id;",
  "hint": "Join employees and departments on their shared dept_id key.",
  "explanation": "An INNER JOIN between employees (aliased e) and departments (aliased d) on e.dept_id = d.dept_id pairs each employee record with its matching department row so d.dept_name can be projected alongside employee details. Qualifying shared column names with table aliases prevents ambiguous column errors when dept_id appears in both tables. Switching to LEFT JOIN is an alternative if employees with a NULL dept_id ever needed to stay visible."
};

export default detail;
