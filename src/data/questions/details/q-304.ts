import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-304",
  "description": "Calculate the percentage of all transactions flagged as fraudulent (is_fraud = 1), rounded to 2 decimal places as fraud_rate_pct.",
  "requiredColumns": [
    "fraud_rate_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Fraud Incident Rate Percentage\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: fraud_rate_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT ROUND((SUM(is_fraud) * 100.0) / COUNT(*), 2) AS fraud_rate_pct FROM transactions;",
  "hint": "Sum the binary is_fraud column as a float, divide by total transactions, and scale to a percentage.",
  "explanation": "Because is_fraud is stored as 0 or 1, SUM(is_fraud) * 100.0 counts fraudulent transactions as a floating-point numerator before dividing by COUNT(*) and rounding to 2 decimal places. Multiplying by 100.0 before dividing prevents SQLite integer truncation that would otherwise produce 0 for small fraud rates. Alternatively, AVG(is_fraud) * 100.0 produces the same ratio when no NULL flags exist."
};

export default detail;
