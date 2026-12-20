import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-046",
  "description": "Select the top 3 highest account balances, ordered by balance descending.",
  "requiredColumns": [
    "customer_name",
    "account_type",
    "balance"
  ],
  "orderMatters": true,
  "orderBy": [
    "balance"
  ],
  "starterQuery": "-- Problem: Highest Account Balances\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: customer_name, account_type, balance\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_name, account_type, balance FROM accounts ORDER BY balance DESC LIMIT 3;",
  "hint": "Sort accounts by balance descending and return the top 3 rows.",
  "explanation": "ORDER BY balance DESC LIMIT 3 surfaces the three largest account balances along with customer_name and account_type. Remember that ORDER BY operates on the whole accounts table before LIMIT slices the top three rows. Avoid adding WHERE status = 'Active' here since all accounts are requested."
};

export default detail;
