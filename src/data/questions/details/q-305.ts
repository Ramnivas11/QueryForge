import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-305",
  "description": "Calculate total Debit transaction volume as debit_vol and total Credit transaction volume as credit_vol in a single summary row.",
  "requiredColumns": [
    "debit_vol",
    "credit_vol"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Debit vs Credit Transaction Volume\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: debit_vol, credit_vol\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(CASE WHEN txn_type = 'Debit' THEN amount ELSE 0 END) AS debit_vol, SUM(CASE WHEN txn_type = 'Credit' THEN amount ELSE 0 END) AS credit_vol FROM transactions;",
  "hint": "Compute both totals in one pass using two conditional SUM(CASE...) expressions for Debit and Credit.",
  "explanation": "Two conditional SUM(CASE WHEN txn_type = ... THEN amount ELSE 0 END) expressions pivot Debit and Credit totals into separate columns within a single table scan. Returning 0 in the ELSE branch avoids NULL propagation if one transaction type happens to be absent. A common mistake is filtering WHERE txn_type = 'Debit', which prevents computing credit_vol in the same row; two scalar subqueries work as an alternative at twice the scan cost."
};

export default detail;
