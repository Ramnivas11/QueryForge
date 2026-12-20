import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-001",
  "description": "Retrieve all columns for employees who are currently Active.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "last_name",
    "dept_id",
    "manager_id",
    "hire_date",
    "salary",
    "status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: All Active Employees\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, first_name, last_name, dept_id, manager_id, hire_date, salary, status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT * FROM employees WHERE status = 'Active';",
  "hint": "Retrieve every column of the employees table and filter rows where status equals 'Active'.",
  "explanation": "SELECT * projects every column from the employees table while WHERE status = 'Active' restricts the result set to currently active personnel. String literals in SQL use single quotes and are case-sensitive in SQLite by default. Although SELECT * is convenient when all columns are explicitly requested, listing explicit column names is preferred in production queries so schema changes do not break downstream consumers."
};

export default detail;
