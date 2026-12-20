import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-292",
  "description": "Find members who checked out more than 1 book on the same borrow_date.",
  "requiredColumns": [
    "member_id",
    "borrow_date",
    "books_borrowed"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Members Who Borrowed Multiple Books on Same Date\n-- Database: Public Library Network | Target Table(s): members, book_loans\n-- Required Output Columns: member_id, borrow_date, books_borrowed\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT member_id, borrow_date, COUNT(*) AS books_borrowed FROM book_loans GROUP BY member_id, borrow_date HAVING COUNT(*) > 1;",
  "hint": "Group book_loans by both member_id and borrow_date, keeping pairs with more than one loan.",
  "explanation": "Composite grouping via GROUP BY member_id, borrow_date counts how many books a patron checked out on the same calendar date, and HAVING COUNT(*) > 1 isolates multi-book checkout sessions. Grouping by member_id alone would measure lifetime borrowing instead of same-day multi-item checkouts. Using a self-join on member_id and borrow_date with differing loan_ids is an alternative that requires DISTINCT."
};

export default detail;
