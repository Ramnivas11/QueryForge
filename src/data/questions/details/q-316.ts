import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-316",
  "description": "Find employees who earn strictly more than their direct manager. Return employee first_name as Employee.",
  "requiredColumns": [
    "Employee"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees Earning More Than Their Manager\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: Employee\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.first_name AS Employee FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;",
  "hint": "Self-join the employees table by matching each employee's manager_id to their manager's emp_id, then compare salaries.",
  "explanation": "A self-join pairs each employee row (aliased e) with their direct manager row (aliased m) via e.manager_id = m.emp_id, bringing both salaries onto the same joined row for comparison. Filtering WHERE e.salary > m.salary keeps only employees earning strictly more than their manager. A common mistake is reversing the join condition (e.emp_id = m.manager_id), which selects managers earning less than subordinates, or forgetting that top executives with NULL manager_id are automatically excluded by an inner join."
};

export default detail;
