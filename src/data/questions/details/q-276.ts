import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-276",
  "description": "Calculate a running total of pages across books ordered by book_id ascending as cumulative_pages.",
  "requiredColumns": [
    "book_id",
    "title",
    "pages",
    "cumulative_pages"
  ],
  "orderMatters": true,
  "orderBy": [
    "book_id"
  ],
  "starterQuery": "-- Problem: Running Total Library Books by Page Count\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: book_id, title, pages, cumulative_pages\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT book_id, title, pages, SUM(pages) OVER (ORDER BY book_id) AS cumulative_pages FROM books ORDER BY book_id;",
  "hint": "Compute an expanding SUM() window of pages ordered by book_id ascending.",
  "explanation": "Using SUM(pages) OVER (ORDER BY book_id) transforms SUM() into a running page tally that adds each subsequent book's length as book_id increases. Because book_id is unique, the default RANGE frame behaves identically to ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Leaving out ORDER BY inside OVER() is a common error that outputs the grand total of all books on every row."
};

export default detail;
