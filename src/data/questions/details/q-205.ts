import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-205",
  "description": "Return account_id and formatted_acc_id formatted with the prefix 'ACC-' followed by account_id.",
  "requiredColumns": [
    "account_id",
    "formatted_acc_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Formatted Account ID Prefix\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: account_id, formatted_acc_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, ('ACC-' || account_id) AS formatted_acc_id FROM accounts;",
  "hint": "Use SQLite's || string concatenation operator to prepend 'ACC-' before account_id.",
  "explanation": "Using the ANSI/SQLite || concatenation operator combines the literal 'ACC-' with account_id, automatically casting the integer ID into text for formatted_acc_id. Avoid using + for string concatenation as in SQL Server, because in SQLite 'ACC-' + account_id triggers numeric addition and turns the text into 0 before adding account_id."
};

export default detail;
