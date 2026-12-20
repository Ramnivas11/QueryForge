import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-239",
  "description": "Find account IDs that have made a Debit transaction but have never received a Credit transaction using EXCEPT.",
  "requiredColumns": [
    "account_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Accounts with Debit but No Credit (EXCEPT)\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id FROM transactions WHERE txn_type = 'Debit' EXCEPT SELECT account_id FROM transactions WHERE txn_type = 'Credit';",
  "hint": "Subtract account IDs with Credit transactions from account IDs with Debit transactions using EXCEPT.",
  "explanation": "Using EXCEPT between Debit and Credit transaction selections returns unique account_id values that appear in Debit history but never appear in Credit history. Compared to NOT IN (SELECT account_id FROM transactions WHERE txn_type = 'Credit'), EXCEPT is null-safe and automatically deduplicates repeated Debit rows. A GROUP BY account_id with HAVING filtering zero Credit counts achieves the same result in one table scan."
};

export default detail;
