import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-265",
  "description": "Calculate a cumulative running total of salary ordered by hire_date ascending as running_payroll. Return first_name, salary, and running_payroll.",
  "requiredColumns": [
    "first_name",
    "salary",
    "running_payroll"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Running Total Payroll by Hire Date\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, salary, running_payroll\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, salary, SUM(salary) OVER (ORDER BY hire_date) AS running_payroll FROM employees ORDER BY hire_date;",
  "hint": "Apply a cumulative SUM() window ordered by hire_date ascending.",
  "explanation": "Adding an ORDER BY clause inside SUM(salary) OVER (ORDER BY hire_date) turns SUM() from a table-wide constant into a chronological running total from the earliest hire forward. Notice that in SQLite, omitting ORDER BY inside OVER() sums the entire table on every row instead of accumulating step by step. Be aware that when two employees share the exact same hire_date, SQL's default RANGE frame adds tied rows together."
};

export default detail;
