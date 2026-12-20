import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-157",
  "description": "Using a CTE AuthorCopies, compute total physical copies per author_id, then join with authors to show author_name and total_copies.",
  "requiredColumns": [
    "author_name",
    "total_copies"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Author Total Copies CTE\n-- Database: Public Library Network | Target Table(s): authors, books\n-- Required Output Columns: author_name, total_copies\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH AuthorCopies AS (SELECT author_id, SUM(copies_total) AS total_copies FROM books GROUP BY author_id) SELECT a.author_name, ac.total_copies FROM authors a JOIN AuthorCopies ac ON a.author_id = ac.author_id;",
  "hint": "Sum copies_total grouped by author_id inside an AuthorCopies CTE, then join with authors.",
  "explanation": "Grouping books by author_id inside the AuthorCopies CTE computes SUM(copies_total) per author before joining to authors on author_id to display author_name alongside total_copies. Pre-aggregating the child table prevents multiplying rows or duplicating author attributes in GROUP BY. Be careful not to use COUNT(*) instead of SUM(copies_total), which counts distinct titles rather than physical book copies."
};

export default detail;
