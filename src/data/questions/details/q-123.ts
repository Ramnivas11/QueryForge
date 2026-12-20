import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-123",
  "description": "Find library members who have never checked out any book.",
  "requiredColumns": [
    "member_id",
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Members with No Borrowing History\n-- Database: Public Library Network | Target Table(s): members, book_loans\n-- Required Output Columns: member_id, name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.member_id, m.name FROM members m LEFT JOIN book_loans bl ON m.member_id = bl.member_id WHERE bl.loan_id IS NULL;",
  "hint": "Left join members to book_loans and isolate records where loan_id is null.",
  "explanation": "A LEFT JOIN from members to book_loans keeps library patrons who have never checked out a book, and WHERE bl.loan_id IS NULL selects only those unmatched members. Watch out for testing bl.return_date IS NULL by mistake—that catches active unreturned checkouts rather than zero borrowing history. A correlated NOT EXISTS subquery checking book_loans avoids any confusion over loan date columns."
};

export default detail;
