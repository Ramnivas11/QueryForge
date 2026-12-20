import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-245",
  "description": "Rank all employees by salary descending (allowing gaps on ties) as salary_rank. Return emp_id, first_name, salary, and salary_rank, ordered by salary_rank.",
  "requiredColumns": [
    "emp_id",
    "first_name",
    "salary",
    "salary_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "salary_rank"
  ],
  "starterQuery": "-- Problem: Rank Employees by Salary Overall\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, first_name, salary, salary_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, first_name, salary, RANK() OVER (ORDER BY salary DESC) AS salary_rank FROM employees ORDER BY salary_rank;",
  "hint": "Apply a competition window ranking function ordered by salary descending and sort the output by that rank.",
  "explanation": "RANK() OVER (ORDER BY salary DESC) assigns identical ranks to tied salaries while skipping subsequent rank numbers (for example, 1, 2, 2, 4), preserving standard competition ranking. Adding ORDER BY salary_rank at the end guarantees the output is sorted from highest to lowest salary. A common mistake is confusing RANK() with DENSE_RANK(), which leaves no gaps after ties, or ROW_NUMBER(), which forces distinct ranks on equal salaries."
};

export default detail;
