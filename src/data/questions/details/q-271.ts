import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-271",
  "description": "For each account_id ordered by txn_date ascending, retrieve the next transaction date as next_txn_date. Return account_id, txn_id, txn_date, and next_txn_date.",
  "requiredColumns": [
    "account_id",
    "txn_id",
    "txn_date",
    "next_txn_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "account_id",
    "txn_date"
  ],
  "starterQuery": "-- Problem: Next Transaction Date per Account (LEAD)\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id, txn_id, txn_date, next_txn_date\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, txn_id, txn_date, LEAD(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS next_txn_date FROM transactions ORDER BY account_id, txn_date;",
  "hint": "Use a lookahead window offset function partitioned by account_id and ordered by txn_date.",
  "explanation": "LEAD(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) peeks forward one row within each account_id partition to capture the timestamp of that customer's next transaction. Partitioning by account_id is essential so each account's final transaction yields NULL rather than pulling the next account's first date. Watch out for omitting ORDER BY txn_date inside OVER(), which makes lookahead order indeterminate."
};

export default detail;
