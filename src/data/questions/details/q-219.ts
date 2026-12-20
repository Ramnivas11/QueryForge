import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-219",
  "description": "Extract the two-digit hour ('00'..'23') from txn_date as txn_hour, and count transactions per hour as txn_count.",
  "requiredColumns": [
    "txn_hour",
    "txn_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Transactions by Hour of Day\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_hour, txn_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT strftime('%H', txn_date) AS txn_hour, COUNT(*) AS txn_count FROM transactions GROUP BY txn_hour;",
  "hint": "Extract the two-digit hour from txn_date with strftime() and group by txn_hour.",
  "explanation": "Using strftime('%H', txn_date) parses the 24-hour clock hour ('00' to '23') from each transaction timestamp, and GROUP BY txn_hour counts transaction traffic per hour. Grouping by the extracted hour string lets you profile peak banking hours without needing date-part tables. Remember '%H' is case-sensitive in strftime() (for example, '%M' extracts minutes rather than months)."
};

export default detail;
