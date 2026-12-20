import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-266",
  "description": "For each employee record in the salaries table ordered by effective_year ascending, calculate the base salary difference relative to their prior recorded year (current minus previous) as salary_diff. Return emp_id, effective_year, amount, and salary_diff ordered by emp_id and effective_year.",
  "requiredColumns": [
    "emp_id",
    "effective_year",
    "amount",
    "salary_diff"
  ],
  "orderMatters": true,
  "orderBy": [
    "emp_id",
    "effective_year"
  ],
  "starterQuery": "-- Problem: Employee Salary Increase vs Prior Year\n-- Database: Corporate HR & Projects | Target Table(s): salaries\n-- Required Output Columns: emp_id, effective_year, amount, salary_diff\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, effective_year, amount, (amount - LAG(amount) OVER (PARTITION BY emp_id ORDER BY effective_year)) AS salary_diff FROM salaries ORDER BY emp_id, effective_year;",
  "hint": "Use a window offset function partitioned by emp_id and ordered by effective_year to compare each salary with the prior record.",
  "explanation": "The LAG() window function partitioned by emp_id and ordered by effective_year fetches each employee's previous recorded salary amount onto the current row, allowing direct subtraction for salary_diff. Because each employee needs an independent timeline, omitting PARTITION BY emp_id is a common mistake that compares one employee's earliest salary against the previous employee's latest salary. A self-join on year offsets is an alternative, but it breaks whenever salary raises skip years."
};

export default detail;
