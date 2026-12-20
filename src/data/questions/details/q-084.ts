import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-084",
  "description": "Count the number of accounts and total balance for each account_type.",
  "requiredColumns": [
    "account_type",
    "num_accounts",
    "total_balance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Account Count by Type\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: account_type, num_accounts, total_balance\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_type, COUNT(*) AS num_accounts, SUM(balance) AS total_balance FROM accounts GROUP BY account_type;",
  "hint": "Group accounts by account_type and compute both row count and summed balance per type.",
  "explanation": "Grouping the accounts table by account_type pairs COUNT(*) and SUM(balance) to report how many accounts and how much capital sit in each account tier. Returning multiple aggregates in one GROUP BY pass is cleaner and faster than running separate filtered queries per account_type. Watch out for using COUNT(balance) instead of COUNT(*) if nullable balances were ever introduced, or accidentally filtering to a single account_type."
};

export default detail;
