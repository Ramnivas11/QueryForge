import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-287",
  "description": "Find opening dates on which more than 1 account was opened.",
  "requiredColumns": [
    "opened_date",
    "accounts_opened"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Accounts with Same Opening Date\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: opened_date, accounts_opened\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT opened_date, COUNT(*) AS accounts_opened FROM accounts GROUP BY opened_date HAVING COUNT(*) > 1;",
  "hint": "Group accounts by opened_date and filter for dates with more than one opened account.",
  "explanation": "Using GROUP BY opened_date with COUNT(*) aggregates daily account openings, and HAVING COUNT(*) > 1 highlights dates where multiple accounts were created. Because opened_date is stored as a calendar date without time suffixes, grouping directly on opened_date buckets accounts by day cleanly; if timestamps with times were present, grouping by date(opened_date) would be necessary."
};

export default detail;
