import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-085",
  "description": "Find account IDs that have made at least 3 transactions.",
  "requiredColumns": [
    "account_id",
    "txn_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Activity Accounts\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id, txn_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, COUNT(*) AS txn_count FROM transactions GROUP BY account_id HAVING COUNT(*) >= 3;",
  "hint": "Group transactions by account_id and filter groups meeting the minimum transaction count after aggregation.",
  "explanation": "Grouping transactions by account_id calculates each account's activity via COUNT(*), and HAVING COUNT(*) >= 3 retains only accounts with three or more transactions. Remember that HAVING evaluates group-level aggregates after GROUP BY, whereas WHERE filters individual rows before grouping. A common mistake is using strictly greater (>) instead of >= or trying to reference COUNT(*) inside WHERE."
};

export default detail;
