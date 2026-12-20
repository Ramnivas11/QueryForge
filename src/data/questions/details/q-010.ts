import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-010",
  "description": "Find customer names and balances for accounts with a balance greater than or equal to $50,000.",
  "requiredColumns": [
    "customer_name",
    "balance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Value Account Balances\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: customer_name, balance\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_name, balance FROM accounts WHERE balance >= 50000;",
  "hint": "Filter accounts using an inclusive greater-than-or-equal comparison on balance.",
  "explanation": "Using >= 50000 in the WHERE clause over accounts includes balances starting at 50,000 and above while projecting customer_name and balance. Writing > 50000 instead of >= 50000 is a common off-by-one mistake that drops accounts sitting at exactly $50,000. Remember to write numeric thresholds as plain numbers without dollar signs or commas."
};

export default detail;
