import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-069",
  "description": "Calculate the total count of physical book copies owned across the entire library catalog.",
  "requiredColumns": [
    "total_copies"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Book Physical Copies\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: total_copies\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(copies_total) AS total_copies FROM books;",
  "hint": "Sum copies_total across all rows in the books table.",
  "explanation": "Using SUM(copies_total) over books adds up physical inventory across every catalog title and aliases the result as total_copies. Counting rows with COUNT(*) instead of summing copies_total is a common mistake that counts distinct titles rather than total physical books owned."
};

export default detail;
