import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-272",
  "description": "Calculate the running net cash flow for account 501 ordered by txn_date ascending, counting Credit transactions as +amount and Debit transactions as -amount, returned as running_flow along with txn_id, txn_type, and amount.",
  "requiredColumns": [
    "txn_id",
    "txn_type",
    "amount",
    "running_flow"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Running Balance of Account Transactions\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, txn_type, amount, running_flow\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, txn_type, amount, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE -amount END) OVER (ORDER BY txn_date) AS running_flow FROM transactions WHERE account_id = 501 ORDER BY txn_date;",
  "hint": "Use a conditional CASE expression inside a running SUM() window function ordered by txn_date for account 501.",
  "explanation": "This query combines conditional aggregation with a running window sum: a CASE expression maps Credit rows to +amount and Debit rows to -amount inside SUM(...) OVER (ORDER BY txn_date). Filtering WHERE account_id = 501 restricts the ledger window to that single account before accumulating cash flow chronologically. Using a regular GROUP BY SUM() instead of SUM() OVER() collapses the transaction rows, and omitting the signed CASE treats debits as inflows."
};

export default detail;
