import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-263",
  "description": "Compare each employee salary with the salary of the previous employee when ordered by hire_date ascending as prev_salary. Return emp_id, first_name, salary, and prev_salary.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "salary",
    "prev_salary"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Salary Comparison with Previous Colleague (LAG)\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, first_name, salary, prev_salary\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, salary, LAG(salary, 1) OVER (ORDER BY hire_date ASC) AS prev_salary FROM employees ORDER BY hire_date ASC;",
  "hint": "Use a lookback window offset function ordered by hire_date ascending to retrieve the prior employee's salary.",
  "explanation": "LAG(salary, 1) OVER (ORDER BY hire_date ASC) reads the salary from one row earlier in hire_date order without requiring a complex self-join or correlated subquery. Because no preceding employee exists for the earliest hire, the first row naturally receives NULL for prev_salary. Leaving out the outer ORDER BY hire_date ASC can display rows out of chronological order even though OVER() ordered the window calculation."
};

export default detail;
