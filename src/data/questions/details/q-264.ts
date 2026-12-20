import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-264",
  "description": "For each employee ordered by hire_date ascending, retrieve the salary of the next employee as next_salary. Return emp_id, first_name, salary, and next_salary.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "salary",
    "next_salary"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Salary Comparison with Next Colleague (LEAD)\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, first_name, salary, next_salary\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, salary, LEAD(salary, 1) OVER (ORDER BY hire_date ASC) AS next_salary FROM employees ORDER BY hire_date ASC;",
  "hint": "Use a lookahead window offset function ordered by hire_date ascending to pull the next employee's salary.",
  "explanation": "LEAD(salary, 1) OVER (ORDER BY hire_date ASC) looks one row forward in chronological hire_date order to attach the subsequent hire's salary onto the current row. The most recently hired employee has no following row, so next_salary evaluates to NULL on the final row. Confusing LEAD() with LAG() reverses the direction and returns the previous salary instead."
};

export default detail;
