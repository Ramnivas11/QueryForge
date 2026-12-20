import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-214",
  "description": "Find first_name, last_name, and hire_date for employees hired in the year 2021.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "hire_date"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employees Hired in 2021\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: first_name, last_name, hire_date\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, hire_date FROM employees WHERE strftime('%Y', hire_date) = '2021';",
  "hint": "Extract the year from hire_date with strftime() and compare against the string '2021'.",
  "explanation": "Filtering WHERE strftime('%Y', hire_date) = '2021' isolates employees hired in 2021 while projecting first_name, last_name, and hire_date. Because strftime('%Y', ...) returns a four-character string, compare it to '2021' in quotes—or alternatively use an index-friendly range filter like hire_date >= '2021-01-01' AND hire_date < '2022-01-01'."
};

export default detail;
