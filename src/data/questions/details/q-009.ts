import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-009",
  "description": "Retrieve all checking accounts that currently have an Active status.",
  "requiredColumns": [
    "account_id",
    "customer_name",
    "balance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Active Bank Checking Accounts\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: account_id, customer_name, balance\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, customer_name, balance FROM accounts WHERE account_type = 'Checking' AND status = 'Active';",
  "hint": "Use AND in WHERE to match both account_type Checking and status Active.",
  "explanation": "A compound WHERE predicate with AND (account_type = 'Checking' AND status = 'Active') ensures every returned account satisfies both conditions simultaneously. Using OR instead of AND is a frequent mistake that leaks closed checking accounts and active savings accounts into the output. Verify exact string capitalization because SQLite string comparisons are case-sensitive."
};

export default detail;
