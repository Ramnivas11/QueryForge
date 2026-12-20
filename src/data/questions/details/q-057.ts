import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-057",
  "description": "Find the minimum salary and maximum salary currently paid across the entire employee directory.",
  "requiredColumns": [
    "min_salary",
    "max_salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Salary Range Spread\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: min_salary, max_salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT MIN(salary) AS min_salary, MAX(salary) AS max_salary FROM employees;",
  "hint": "Compute both MIN(salary) and MAX(salary) in a single SELECT over employees.",
  "explanation": "Calling MIN(salary) and MAX(salary) in the same SELECT list extracts the lowest and highest salaries across the employees table in a single scan. Querying both extremes together avoids running two separate ORDER BY ... LIMIT 1 queries. Remember to alias both columns as min_salary and max_salary to match required output headers."
};

export default detail;
