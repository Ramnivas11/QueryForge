import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-110",
  "description": "Identify departments that currently have no employees assigned.",
  "requiredColumns": [
    "dept_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Departments with No Employees\n-- Database: Corporate HR & Projects | Target Table(s): departments, employees\n-- Required Output Columns: dept_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT d.dept_name FROM departments d LEFT JOIN employees e ON d.dept_id = e.dept_id WHERE e.emp_id IS NULL;",
  "hint": "LEFT JOIN departments to employees and filter for rows where the employee key is null.",
  "explanation": "This anti-join pattern starts with a LEFT JOIN from departments to employees so unmatched departments receive NULL across all employee columns, and then filters WHERE e.emp_id IS NULL to isolate departments with zero staff. Testing for NULL on the primary key of the right-hand table reliably distinguishes unmatched parents from employees who merely have null optional fields. Using NOT IN (SELECT dept_id FROM employees) is an alternative, though it silently returns zero rows if any employee has a NULL dept_id."
};

export default detail;
