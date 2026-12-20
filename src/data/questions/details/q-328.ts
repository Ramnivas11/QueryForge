import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-328",
  "description": "Find the author whose books have been borrowed the most times across all book loans.",
  "requiredColumns": [
    "author_name",
    "total_borrows"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_borrows"
  ],
  "starterQuery": "-- Problem: Most Borrowed Author by Total Loans\n-- Database: Public Library Network | Target Table(s): authors, books, book_loans\n-- Required Output Columns: author_name, total_borrows\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT a.author_name, COUNT(bl.loan_id) AS total_borrows FROM authors a JOIN books b ON a.author_id = b.author_id JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY a.author_id, a.author_name ORDER BY total_borrows DESC LIMIT 1;",
  "hint": "Join authors, books, and book_loans, count loans per author, and keep the highest total.",
  "explanation": "A three-table inner join links authors through books to book_loans so every borrow record is attributed to its author. Grouping by a.author_id and a.author_name aggregates total loans with COUNT(bl.loan_id), and ordering descending with LIMIT 1 selects the most borrowed author. Watch out for joining only authors to books, which measures catalog size instead of borrowing demand, or omitting author_id from GROUP BY if two authors share a name."
};

export default detail;
