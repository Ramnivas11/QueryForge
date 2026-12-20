import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-182",
  "description": "Select each employee's first_name and their manager's first_name as manager_name. If the employee has no manager, display 'None'.",
  "requiredColumns": [
    "first_name",
    "manager_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Manager Name with Coalesce Default\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, manager_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name, COALESCE(m.first_name, 'None') AS manager_name FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id;",
  "hint": "Left join employees to itself to keep staff without managers, then apply COALESCE for the fallback label.",
  "explanation": "Using a LEFT JOIN from employees (e) to employees (m) on e.manager_id = m.emp_id keeps top executives whose manager_id is NULL, and COALESCE(m.first_name, 'None') substitutes 'None' whenever m.first_name is NULL. A common mistake is using an INNER JOIN, which silently drops employees with no manager before COALESCE ever runs. A CASE WHEN m.first_name IS NULL expression works as a more verbose alternative."
};

export default detail;
