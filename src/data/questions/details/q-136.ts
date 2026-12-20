import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-136",
  "description": "Find accounts whose balance is strictly greater than the overall average balance of all accounts.",
  "requiredColumns": [
    "customer_name",
    "balance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Accounts with Above Average Balances\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: customer_name, balance\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_name, balance FROM accounts WHERE balance > (SELECT AVG(balance) FROM accounts);",
  "hint": "Filter accounts whose balance exceeds a scalar subquery returning the average account balance.",
  "explanation": "This query uses a non-correlated scalar subquery to compute the institution-wide AVG(balance) across all accounts and filters outer rows strictly above that figure. Because the inner query takes no outer alias reference, SQLite evaluates the global average once before scanning accounts. Be careful not to use >= when the prompt specifies strictly greater, and remember aggregates cannot appear directly in WHERE without a subquery or CTE."
};

export default detail;
