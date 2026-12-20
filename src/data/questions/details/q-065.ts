import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-065",
  "description": "Find the total sum of balances across all Active accounts.",
  "requiredColumns": [
    "total_deposits"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Banking Deposits Balance\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: total_deposits\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(balance) AS total_deposits FROM accounts WHERE status = 'Active';",
  "hint": "Filter accounts by Active status and sum the balance column.",
  "explanation": "Filtering WHERE status = 'Active' excludes inactive or closed accounts before SUM(balance) totals institution deposits as total_deposits. Verify that 'Active' uses an uppercase A, because SQLite text comparisons are case-sensitive."
};

export default detail;
