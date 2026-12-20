import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-029",
  "description": "Retrieve all transaction details for transactions where is_fraud is equal to 1.",
  "requiredColumns": [
    "txn_id",
    "account_id",
    "amount",
    "txn_date"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Flagged Fraudulent Transactions\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, account_id, amount, txn_date\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, account_id, amount, txn_date FROM transactions WHERE is_fraud = 1;",
  "hint": "Filter transactions where the binary is_fraud column equals 1.",
  "explanation": "Filtering WHERE is_fraud = 1 extracts flagged transactions directly from transactions while projecting txn_id, account_id, amount, and txn_date. Matching integer 1 (without quotes) follows SQLite boolean flag conventions; avoid SELECT * if only the four audit columns are requested."
};

export default detail;
