import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-181",
  "description": "Find employees who have no direct manager assigned (missing manager_id).",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "last_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Executives Without Managers\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, first_name, last_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, last_name FROM employees WHERE manager_id IS NULL;",
  "hint": "Check for missing manager_id values using SQL's IS NULL predicate.",
  "explanation": "In SQL three-valued logic, NULL means missing or unknown rather than a concrete value, so WHERE manager_id IS NULL must be used to find employees without a manager. Writing WHERE manager_id = NULL is a frequent mistake that always evaluates to unknown and returns zero rows."
};

export default detail;
