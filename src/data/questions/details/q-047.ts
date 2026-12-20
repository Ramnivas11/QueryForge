import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-047",
  "description": "Find the 5 most recent transactions, ordered by txn_date descending.",
  "requiredColumns": [
    "txn_id",
    "amount",
    "txn_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "txn_date"
  ],
  "starterQuery": "-- Problem: Most Recent Transactions\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, amount, txn_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, amount, txn_date FROM transactions ORDER BY txn_date DESC LIMIT 5;",
  "hint": "Order transactions newest-first by txn_date and restrict to 5 rows.",
  "explanation": "Sorting ISO 8601 timestamps via ORDER BY txn_date DESC places the latest transactions first so LIMIT 5 builds a five-item recent activity feed. Leaving out DESC returns the five oldest transactions from the start of the ledger."
};

export default detail;
