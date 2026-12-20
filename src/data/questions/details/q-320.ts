import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-320",
  "description": "Find transactions where the same account made another transaction within 3 days of its immediately preceding transaction. Return txn_id and account_id.",
  "requiredColumns": [
    "txn_id",
    "account_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Consecutive Transactions Within 3 Days\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, account_id\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH TxnDiffs AS (SELECT txn_id, account_id, txn_date, LAG(txn_date) OVER (PARTITION BY account_id ORDER BY txn_date) AS prev_date FROM transactions) SELECT txn_id, account_id FROM TxnDiffs WHERE prev_date IS NOT NULL AND (julianday(txn_date) - julianday(prev_date)) <= 3.0;",
  "hint": "Pull each account's previous transaction date with a window offset function, then filter by date difference in days.",
  "explanation": "First, a CTE computes LAG(txn_date) partitioned by account_id and ordered by txn_date to pair each transaction with the same account's immediately preceding timestamp. In the outer query, julianday() date arithmetic filters for consecutive transactions occurring within 3.0 days of each other while excluding the initial NULL lag row. Watch out for omitting PARTITION BY account_id, which falsely compares timestamps across different accounts, or subtracting date strings directly instead of converting with julianday()."
};

export default detail;
