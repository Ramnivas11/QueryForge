import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-088",
  "description": "Find the total number of book titles and total copies per genre.",
  "requiredColumns": [
    "genre",
    "title_count",
    "total_copies"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Books Count by Genre\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: genre, title_count, total_copies\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT genre, COUNT(*) AS title_count, SUM(copies_total) AS total_copies FROM books GROUP BY genre;",
  "hint": "Group the books table by genre and compute both the title count and summed copies_total per group.",
  "explanation": "Using GROUP BY genre lets COUNT(*) tally distinct book titles while SUM(copies_total) adds physical inventory copies across each literary genre in a single pass. Computing both aggregates side by side avoids scanning the books table twice. A common mistake is counting copies_total instead of summing it, or grouping by book_id which prevents rolling up totals to the genre level."
};

export default detail;
