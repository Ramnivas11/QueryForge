import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-308",
  "description": "For every book in the catalog (including books never borrowed), count how many times it has been loaned as times_borrowed. Return title and times_borrowed.",
  "requiredColumns": [
    "title",
    "times_borrowed"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Book Loan Counts Across Catalog\n-- Database: Public Library Network | Target Table(s): books, book_loans\n-- Required Output Columns: title, times_borrowed\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT b.title, COUNT(bl.loan_id) AS times_borrowed FROM books b LEFT JOIN book_loans bl ON b.book_id = bl.book_id GROUP BY b.book_id, b.title;",
  "hint": "Left join books to book_loans and count the loan primary key rather than all rows per book.",
  "explanation": "A LEFT JOIN from books to book_loans preserves titles with zero borrowing history, while COUNT(bl.loan_id) skips NULL-padded unmatched rows so never-borrowed books accurately show 0 instead of 1. Grouping by both b.book_id and b.title prevents merging distinct editions or titles that share the same name. Counting COUNT(*) or switching to INNER JOIN are the two most frequent mistakes on zero-count rollup queries."
};

export default detail;
