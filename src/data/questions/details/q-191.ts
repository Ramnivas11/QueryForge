import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-191",
  "description": "Find loan_id and member_id for book loans that have not yet been returned (null return_date).",
  "requiredColumns": [
    "loan_id",
    "member_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Unreturned Book Loans Return Date Check\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: loan_id, member_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT loan_id, member_id FROM book_loans WHERE return_date IS NULL;",
  "hint": "Filter book_loans for missing return dates using IS NULL.",
  "explanation": "Applying WHERE return_date IS NULL on book_loans returns loan_id and member_id for every checkout that has not yet been returned. In SQL, missing values must be tested with IS NULL rather than = NULL, because comparing anything with = NULL evaluates to unknown and yields zero rows."
};

export default detail;
