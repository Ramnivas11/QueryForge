import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-037",
  "description": "Retrieve the first name, last name, and salary of the top 3 highest earning employees, ordered descending by salary.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "salary"
  ],
  "orderMatters": true,
  "orderBy": [
    "salary"
  ],
  "starterQuery": "-- Problem: Top 3 Highest Paid Employees\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, salary\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, salary FROM employees ORDER BY salary DESC LIMIT 3;",
  "hint": "Sort employees by salary descending and cap the output to 3 rows with LIMIT.",
  "explanation": "Combining ORDER BY salary DESC with LIMIT 3 sorts all employees from highest to lowest compensation and keeps the top three records. Leaving out DESC defaults to ascending order and returns the three lowest salaries instead. If tied third-place salaries needed to all appear, DENSE_RANK() in a CTE would be the alternative over LIMIT."
};

export default detail;
