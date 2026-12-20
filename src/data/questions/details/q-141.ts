import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-141",
  "description": "Find names of members who have at least one currently active unreturned book loan using EXISTS.",
  "requiredColumns": [
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Members Currently Borrowing Books\n-- Database: Public Library Network | Target Table(s): members, book_loans\n-- Required Output Columns: name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.name FROM members m WHERE EXISTS (SELECT 1 FROM book_loans bl WHERE bl.member_id = m.member_id AND bl.return_date IS NULL);",
  "hint": "Check each member with a correlated EXISTS subquery on book_loans matching member_id where return_date is null.",
  "explanation": "A correlated EXISTS semi-join tests whether each member has at least one row in book_loans with return_date IS NULL, returning matching member names without duplicating patrons who currently have multiple books checked out. Remember to test return_date with IS NULL rather than = NULL, and correlate bl.member_id = m.member_id inside the subquery. Joining members directly to book_loans requires DISTINCT to avoid repeat rows."
};

export default detail;
