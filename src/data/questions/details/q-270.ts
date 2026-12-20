import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-270",
  "description": "For each account_id ordered by txn_date ascending, return account_id, txn_id, amount, and the previous transaction amount as prev_amount.",
  "requiredColumns": [
    "account_id",
    "txn_id",
    "amount",
    "prev_amount"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Previous Transaction Amount per Account (LAG)\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id, txn_id, amount, prev_amount\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, txn_id, amount, LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_amount FROM transactions ORDER BY account_id, txn_date;",
  "hint": "Use a lookback window offset function partitioned by account_id and ordered by txn_date.",
  "explanation": "LAG(amount) OVER (PARTITION BY account_id ORDER BY txn_date) fetches each account's immediately preceding transaction amount without crossing account boundaries. Partitioning by account_id ensures every account's first transaction gets NULL for prev_amount instead of inheriting another customer's amount. Ordering the outer query by account_id and txn_date keeps each account's timeline contiguous."
};

export default detail;
