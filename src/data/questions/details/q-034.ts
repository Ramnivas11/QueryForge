import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-034",
  "description": "List all loan_ids, member_ids, and late_fee amounts where late_fee is greater than 0.",
  "requiredColumns": [
    "loan_id",
    "member_id",
    "late_fee"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Late Fee Incurred Loans\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: loan_id, member_id, late_fee\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT loan_id, member_id, late_fee FROM book_loans WHERE late_fee > 0;",
  "hint": "Filter book_loans where late_fee is strictly positive.",
  "explanation": "Applying WHERE late_fee > 0 over book_loans isolates returned or overdue loans that accrued penalty fees while projecting loan_id, member_id, and late_fee. Filtering > 0 avoids returning loans with a zero fee (0.0) or NULL late_fee. Double-check column selection so you include all three required columns."
};

export default detail;
