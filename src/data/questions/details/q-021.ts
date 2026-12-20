import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-021",
  "description": "Find all active employees who belong to department 1 (Engineering) or department 2 (Sales).",
  "requiredColumns": [
    "first_name",
    "last_name",
    "dept_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active Employees in Engineering or Sales\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, dept_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, dept_id FROM employees WHERE status = 'Active' AND dept_id IN (1, 2);",
  "hint": "Combine an equality filter on status with an IN filter on dept_id using AND.",
  "explanation": "Combining status = 'Active' AND dept_id IN (1, 2) restricts employees to active staff in Engineering or Sales cleanly. Because IN has higher precedence than AND/OR logic ambiguity, IN avoids the common precedence bug of writing status = 'Active' AND dept_id = 1 OR dept_id = 2 without parentheses (which accidentally includes inactive staff in department 2)."
};

export default detail;
