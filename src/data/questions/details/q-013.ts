import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-013",
  "description": "Find all distinct literary genres represented in the library book catalog.",
  "requiredColumns": [
    "genre"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Distinct Book Genres\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: genre\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT DISTINCT genre FROM books;",
  "hint": "Apply DISTINCT to the genre column of the books table.",
  "explanation": "SELECT DISTINCT genre scans the books table and removes repeated genre strings so every literary category appears only once in the output. Without DISTINCT, a library with multiple titles in the same genre returns duplicate genre rows. Grouping via SELECT genre FROM books GROUP BY genre is an equivalent alternative when you also want counts per genre."
};

export default detail;
