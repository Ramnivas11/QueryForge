import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-326",
  "description": "Find the single calendar day (date portion) with the highest total transaction volume.",
  "requiredColumns": [
    "txn_day",
    "daily_total"
  ],
  "orderMatters": true,
  "orderBy": [
    "daily_total"
  ],
  "starterQuery": "-- Problem: Peak Transaction Volume Day\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: txn_day, daily_total\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT date(txn_date) AS txn_day, SUM(amount) AS daily_total FROM transactions GROUP BY txn_day ORDER BY daily_total DESC LIMIT 1;",
  "hint": "Extract the calendar date from txn_date, sum amounts per day, and return the highest-volume day.",
  "explanation": "Grouping by SQLite's date(txn_date) function strips timestamps down to calendar dates so SUM(amount) aggregates daily transaction volume cleanly. Sorting by daily_total descending with LIMIT 1 isolates the single highest-volume day. A common mistake is grouping directly on raw txn_date when timestamps include hours and minutes, which fragments a single day into multiple groups; using RANK() in a CTE is a good alternative if tied peak days should all appear."
};

export default detail;
