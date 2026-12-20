import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-254",
  "description": "Find the single largest transaction per account_id using a window ranking function. Return account_id, txn_id, and amount.",
  "requiredColumns": [
    "account_id",
    "txn_id",
    "amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Largest Transaction per Account\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id, txn_id, amount\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH MaxTxn AS (SELECT account_id, txn_id, amount, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY amount DESC) AS rn FROM transactions) SELECT account_id, txn_id, amount FROM MaxTxn WHERE rn = 1;",
  "hint": "Partition transactions by account_id ordered by amount descending in a CTE, then filter for the first row per account.",
  "explanation": "This solution applies the top-N per group pattern using ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY amount DESC) inside a CTE so each transaction receives a per-account sequence number. The outer query filters to rank 1 to return the account_id, txn_id, and amount of each account's largest transaction. Using GROUP BY account_id with MAX(amount) is a common pitfall because it cannot reliably identify the matching txn_id without an extra join or subquery."
};

export default detail;
