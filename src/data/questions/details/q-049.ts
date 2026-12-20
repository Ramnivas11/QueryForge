import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-049",
  "description": "Retrieve the top 4 movies with the highest box office revenue, ordered descending by box_office_millions.",
  "requiredColumns": [
    "title",
    "box_office_millions"
  ],
  "orderMatters": true,
  "orderBy": [
    "box_office_millions"
  ],
  "starterQuery": "-- Problem: Top Box Office Grossing Films\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, box_office_millions\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, box_office_millions FROM movies ORDER BY box_office_millions DESC LIMIT 4;",
  "hint": "Order movies by box_office_millions descending and cap output to 4 rows.",
  "explanation": "Using ORDER BY box_office_millions DESC LIMIT 4 returns the four highest-grossing titles in movies without needing joins or aggregation. Remember that SQLite evaluates ORDER BY before LIMIT, ensuring the true top four rows are selected rather than four arbitrary rows."
};

export default detail;
