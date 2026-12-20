import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-066",
  "description": "Calculate the total dollar sum of all non-fraudulent Debit transactions.",
  "requiredColumns": [
    "total_debit_volume"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Debit Transaction Volume\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: total_debit_volume\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(amount) AS total_debit_volume FROM transactions WHERE txn_type = 'Debit' AND is_fraud = 0;",
  "hint": "Filter transactions for Debit type and non-fraud flag (is_fraud = 0) before summing amount.",
  "explanation": "Combining WHERE txn_type = 'Debit' AND is_fraud = 0 isolates legitimate debit spending before SUM(amount) aggregates total_debit_volume. Forgetting is_fraud = 0 mixes fraudulent charges into valid spend, and using OR instead of AND lets non-fraudulent Credit deposits enter the sum."
};

export default detail;
