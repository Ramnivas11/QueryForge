import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-329",
  "description": "For currently unreturned loans (null return_date), find the book title that has been borrowed the longest (earliest borrow_date).",
  "requiredColumns": [
    "title",
    "borrow_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "borrow_date"
  ],
  "starterQuery": "-- Problem: Longest Overdue Unreturned Book\n-- Database: Public Library Network | Target Table(s): books, book_loans\n-- Required Output Columns: title, borrow_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT b.title, bl.borrow_date FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE bl.return_date IS NULL ORDER BY bl.borrow_date ASC LIMIT 1;",
  "hint": "Filter book_loans for null return dates, join with books to get titles, and sort earliest borrow_date first.",
  "explanation": "Joining book_loans to books and filtering WHERE bl.return_date IS NULL restricts the search to books that are still checked out. Ordering by bl.borrow_date ascending with LIMIT 1 finds the loan that started earliest and has been overdue the longest. Using = NULL instead of IS NULL is a common SQL trap that always returns zero rows because NULL comparisons evaluate to unknown; alternatively, a MIN(borrow_date) subquery handles tied earliest dates."
};

export default detail;
