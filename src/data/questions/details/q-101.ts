import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-101",
  "description": "Find loan_id, customer_name, loan_type, and monthly_payment for Active loans.",
  "requiredColumns": [
    "loan_id",
    "customer_name",
    "loan_type",
    "monthly_payment"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active Loans with Account Details\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts, loans\n-- Required Output Columns: loan_id, customer_name, loan_type, monthly_payment\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT l.loan_id, a.customer_name, l.loan_type, l.monthly_payment FROM loans l INNER JOIN accounts a ON l.account_id = a.account_id WHERE l.status = 'Active';",
  "hint": "Join loans to accounts on account_id and filter for loans whose status is Active.",
  "explanation": "Joining loans with accounts on account_id pairs loan terms with the borrower's customer_name, while WHERE l.status = 'Active' isolates open loans from paid-off or defaulted ones. Always qualify status with the loans alias (l.status) in multi-table joins so column references stay clear if the other table also adds a status column. A common mistake is omitting the status filter or applying string comparisons with mismatched casing."
};

export default detail;
