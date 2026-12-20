import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-197",
  "description": "Return emp_id and employee_full_name by combining first_name and last_name with a single space.",
  "requiredColumns": [
    "emp_id",
    "employee_full_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Full Employee Name Concatenation\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, employee_full_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name || ' ' || last_name AS employee_full_name FROM employees;",
  "hint": "Use SQLite's || operator to join first_name, a single space string, and last_name.",
  "explanation": "SQLite's || string concatenation operator combines first_name || ' ' || last_name into employee_full_name with an explicit space literal between names. Avoid calling CONCAT() or using + for text concatenation in SQLite, because + performs numeric addition and coerces non-numeric strings to 0."
};

export default detail;
