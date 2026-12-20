import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-325",
  "description": "Find the median account balance (at position (total_count + 1) / 2 when sorted by balance ascending). Return balance.",
  "requiredColumns": [
    "balance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Bank Account Median Balance Approximator\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: balance\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH NumberedAccounts AS (SELECT balance, ROW_NUMBER() OVER (ORDER BY balance) AS rn, COUNT(*) OVER () AS total_count FROM accounts) SELECT balance FROM NumberedAccounts WHERE rn = (total_count + 1) / 2;",
  "hint": "Combine row numbering and total row count window functions in a CTE, then select the middle position.",
  "explanation": "Inside a CTE, ROW_NUMBER() OVER (ORDER BY balance) assigns sorted positions while COUNT(*) OVER () attaches the table's total row count to every row without collapsing rows via GROUP BY. The outer query then selects the row at position (total_count + 1) / 2 using integer division to pinpoint the median balance. A frequent mistake is sorting balances in an outer ORDER BY instead of inside OVER(), or forgetting that SQLite integer division differs from averaging the middle pair on even-sized sets."
};

export default detail;
