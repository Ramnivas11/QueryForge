import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-275",
  "description": "For each member ordered by borrow_date ascending, find their previous borrow_date as prev_borrow_date. Return member_id, loan_id, borrow_date, and prev_borrow_date.",
  "requiredColumns": [
    "member_id",
    "loan_id",
    "borrow_date",
    "prev_borrow_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "member_id",
    "borrow_date"
  ],
  "starterQuery": "-- Problem: Previous Book Loan by Member (LAG)\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: member_id, loan_id, borrow_date, prev_borrow_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT member_id, loan_id, borrow_date, LAG(borrow_date) OVER (PARTITION BY member_id ORDER BY borrow_date) AS prev_borrow_date FROM book_loans ORDER BY member_id, borrow_date;",
  "hint": "Retrieve the prior borrow_date within each member_id partition ordered chronologically using a window offset function.",
  "explanation": "Applying LAG(borrow_date) OVER (PARTITION BY member_id ORDER BY borrow_date) attaches each patron's immediately preceding checkout date onto the current loan row. Partitioning by member_id resets the lookback per patron so every member's first loan reports NULL instead of borrowing another member's timestamp. Sorting the outer SELECT by member_id and borrow_date keeps each member's checkout history grouped cleanly."
};

export default detail;
