import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-192",
  "description": "Return loan_id, borrow_date, and return_status (the return_date, or 'Still Out' when unreturned) from book_loans.",
  "requiredColumns": [
    "loan_id",
    "borrow_date",
    "return_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Book Loan Return Status Label\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: loan_id, borrow_date, return_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT loan_id, borrow_date, COALESCE(return_date, 'Still Out') AS return_status FROM book_loans;",
  "hint": "Wrap the nullable return_date column in COALESCE() with the 'Still Out' fallback string.",
  "explanation": "Passing return_date and 'Still Out' to COALESCE() prints the actual return date when present and substitutes 'Still Out' whenever return_date is NULL. Because COALESCE stops at the first non-null argument, it handles unreturned checkouts without filtering any rows out of book_loans. A searched CASE WHEN return_date IS NULL check achieves the identical display output."
};

export default detail;
