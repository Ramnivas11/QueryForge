import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-190",
  "description": "List txn_id, amount, and payee (the matched merchant_name from a LEFT JOIN with merchants, defaulting to 'Direct Transfer / Wire' when null).",
  "requiredColumns": [
    "txn_id",
    "amount",
    "payee"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Merchant Name Display with Coalesce\n-- Database: Fintech & Banking Transactions | Target Table(s): merchants, transactions\n-- Required Output Columns: txn_id, amount, payee\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT t.txn_id, t.amount, COALESCE(m.merchant_name, 'Direct Transfer / Wire') AS payee FROM transactions t LEFT JOIN merchants m ON t.merchant_id = m.merchant_id;",
  "hint": "Left join transactions to merchants so non-merchant wires stay included, then wrap merchant_name in COALESCE().",
  "explanation": "A LEFT JOIN from transactions to merchants on merchant_id retains peer-to-peer and wire transfers whose merchant_id is NULL, letting COALESCE(m.merchant_name, 'Direct Transfer / Wire') supply a readable payee label. Switching to an INNER JOIN is a common error that drops all non-merchant transactions instead of labeling them. Using CASE WHEN m.merchant_name IS NULL is an equivalent alternative."
};

export default detail;
