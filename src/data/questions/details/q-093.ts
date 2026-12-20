import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-093",
  "description": "List employee full name and their manager's full name using a self-join on employees.",
  "requiredColumns": [
    "employee_name",
    "manager_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employee and Manager Direct Reports\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: employee_name, manager_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name || ' ' || e.last_name AS employee_name, m.first_name || ' ' || m.last_name AS manager_name FROM employees e INNER JOIN employees m ON e.manager_id = m.emp_id;",
  "hint": "Join the employees table to itself under two aliases, matching each employee's manager_id to the manager's emp_id.",
  "explanation": "A self-join aliases the employees table twice—once as e for subordinates and once as m for managers—joining on e.manager_id = m.emp_id to resolve hierarchical reporting lines within one table. Concatenating first_name and last_name with SQLite's || operator formats both full names cleanly. Using INNER JOIN excludes top-level executives whose manager_id is NULL; switching to LEFT JOIN is the alternative if un-managed executives should still appear."
};

export default detail;
