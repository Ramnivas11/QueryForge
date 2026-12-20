import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-171",
  "description": "Select txn_id, amount, and fraud_label: 'FRAUD ALERT' if is_fraud = 1, else 'Normal'.",
  "requiredColumns": [
    "txn_id",
    "amount",
    "fraud_label"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Transaction Fraud Alert Tag\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_id, amount, fraud_label\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT txn_id, amount, CASE WHEN is_fraud = 1 THEN 'FRAUD ALERT' ELSE 'Normal' END AS fraud_label FROM transactions;",
  "hint": "Use a CASE expression on the is_fraud flag to emit either an alert label or Normal.",
  "explanation": "Inspecting the binary is_fraud column inside a CASE expression maps flagged transactions (1) to 'FRAUD ALERT' and legitimate ones (0) to 'Normal' for compliance review. Because exact label casing matters in grading and automated alerts, double-check 'FRAUD ALERT' versus 'Normal'. Filtering WHERE is_fraud = 1 instead of categorizing every row is a common mistake that omits normal transactions from the ledger output."
};

export default detail;
