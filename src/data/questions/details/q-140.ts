import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-140",
  "description": "Find titles of books that have more pages than Clean Code (book_id = 105).",
  "requiredColumns": [
    "title",
    "pages"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Books with More Pages than Clean Code\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, pages\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, pages FROM books WHERE pages > (SELECT pages FROM books WHERE book_id = 105);",
  "hint": "Compare each book's page count against a scalar subquery that looks up the pages column for book_id 105.",
  "explanation": "A single-row scalar subquery retrieves the page count for Clean Code (book_id = 105) so the outer query can filter all books whose pages strictly exceed that threshold. Using a scalar subquery avoids hardcoding a magic number and stays accurate if the catalog changes. A self-join against books filtered to book_id = 105 works as an alternative, while returning multiple columns or rows from the subquery would cause an error."
};

export default detail;
