import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-213",
  "description": "Return emp_id and hire_year (the 4-digit year string extracted from hire_date).",
  "requiredColumns": [
    "emp_id",
    "hire_year"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employee Hire Year Extraction\n-- Database: Corporate HR & Projects | Target Table(s): employees\n-- Required Output Columns: emp_id, hire_year\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, strftime('%Y', hire_date) AS hire_year FROM employees;",
  "hint": "Extract the 4-digit year string from hire_date using SQLite's strftime() function.",
  "explanation": "SQLite's strftime('%Y', hire_date) parses the ISO date string and returns the four-digit year as text (for example, '2021') aliased hire_year. Unlike PostgreSQL's EXTRACT() or MySQL's YEAR(), strftime() is SQLite's built-in date-formatting function and outputs text rather than an integer."
};

export default detail;
