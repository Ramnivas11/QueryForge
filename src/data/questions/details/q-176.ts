import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-176",
  "description": "Label loans: 'Returned' if return_date is present (not null), else 'Checked Out'. Return loan_id, member_id, and loan_status.",
  "requiredColumns": [
    "loan_id",
    "member_id",
    "loan_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Member Loan Return Status\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: loan_id, member_id, loan_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT loan_id, member_id, CASE WHEN return_date IS NOT NULL THEN 'Returned' ELSE 'Checked Out' END AS loan_status FROM book_loans;",
  "hint": "Test whether return_date is present using IS NOT NULL inside a CASE expression.",
  "explanation": "Checking WHEN return_date IS NOT NULL inside CASE distinguishes returned loans from active checkouts that still have a NULL return_date. Using != NULL or = NULL instead of IS NOT NULL is a frequent SQL mistake because any comparison with NULL evaluates to unknown, sending every row into the ELSE branch. Alternatively, CASE WHEN return_date IS NULL THEN 'Checked Out' ELSE 'Returned' END expresses the same binary check."
};

export default detail;
