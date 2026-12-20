import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-189",
  "description": "Find transactions that have no merchant associated (null merchant_id).",
  "requiredColumns": [
    "txn_id",
    "account_id",
    "amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Transactions Without Merchant (Transfers)\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, account_id, amount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, account_id, amount FROM transactions WHERE merchant_id IS NULL;",
  "hint": "Filter transactions for missing merchant associations using IS NULL on merchant_id.",
  "explanation": "Applying WHERE merchant_id IS NULL over transactions isolates transfers, wires, and peer-to-peer entries that have no linked merchant_id. Using IS NULL avoids the common = NULL bug, and projecting txn_id, account_id, and amount keeps the audit output focused."
};

export default detail;
