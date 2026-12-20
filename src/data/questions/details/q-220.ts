import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-220",
  "description": "Calculate the total dollar sum of transactions in August 2023 as august_total.",
  "requiredColumns": [
    "august_total"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: August 2023 Transactions Total\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: august_total\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(amount) AS august_total FROM transactions WHERE strftime('%Y-%m', txn_date) = '2023-08';",
  "hint": "Filter transactions to August 2023 using strftime('%Y-%m', ...) before summing amount.",
  "explanation": "Formatting txn_date with strftime('%Y-%m', txn_date) = '2023-08' isolates every transaction in August 2023 regardless of day or timestamp precision, allowing SUM(amount) to compute august_total. An index-friendly alternative is a half-open range check: txn_date >= '2023-08-01' AND txn_date < '2023-09-01'. Using BETWEEN '2023-08-01' AND '2023-08-31' without time bounds is risky when timestamps include hours and minutes on August 31."
};

export default detail;
