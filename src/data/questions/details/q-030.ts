import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-030",
  "description": "Find all Debit transactions with an amount exceeding $500.",
  "requiredColumns": [
    "txn_id",
    "amount",
    "txn_date"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Large Debit Transactions\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, amount, txn_date\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, amount, txn_date FROM transactions WHERE txn_type = 'Debit' AND amount > 500;",
  "hint": "Combine the Debit transaction type check and amount > 500 filter using AND.",
  "explanation": "A compound WHERE predicate (txn_type = 'Debit' AND amount > 500) returns only outgoing debit transactions strictly exceeding $500. Omitting the txn_type check includes large Credit deposits, and using >= 500 includes $500 transactions erroneously."
};

export default detail;
