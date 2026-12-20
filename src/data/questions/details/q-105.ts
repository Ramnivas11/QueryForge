import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-105",
  "description": "List loan_id, member name, and book title for loans that have not yet been returned.",
  "requiredColumns": [
    "loan_id",
    "member_name",
    "book_title"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active Book Loans with Member Info\n-- Database: Public Library Network | Target Table(s): books, members, book_loans\n-- Required Output Columns: loan_id, member_name, book_title\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT l.loan_id, m.name AS member_name, b.title AS book_title FROM book_loans l INNER JOIN members m ON l.member_id = m.member_id INNER JOIN books b ON l.book_id = b.book_id WHERE l.return_date IS NULL;",
  "hint": "Join book_loans to members and books, then filter for loans where return_date is null.",
  "explanation": "Joining book_loans to members on member_id and books on book_id identifies who borrowed which title, while WHERE l.return_date IS NULL filters specifically to unreturned checkouts. In SQL, missing values must be tested with IS NULL rather than = NULL because equality against NULL always evaluates to unknown and returns zero rows. Also make sure to alias m.name and b.title as requested to match the output schema."
};

export default detail;
