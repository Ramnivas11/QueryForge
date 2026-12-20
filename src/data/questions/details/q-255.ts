import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-255",
  "description": "Rank all active accounts by balance descending without gaps on ties as balance_rank. Return account_id, customer_name, balance, and balance_rank, ordered by balance_rank.",
  "requiredColumns": [
    "account_id",
    "customer_name",
    "balance",
    "balance_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "balance_rank"
  ],
  "starterQuery": "-- Problem: Rank Accounts by Balance\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: account_id, customer_name, balance, balance_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, customer_name, balance, DENSE_RANK() OVER (ORDER BY balance DESC) AS balance_rank FROM accounts WHERE status = 'Active' ORDER BY balance_rank;",
  "hint": "Filter for Active accounts and apply a gapless window ranking function ordered by balance descending.",
  "explanation": "Filtering WHERE status = 'Active' before applying DENSE_RANK() OVER (ORDER BY balance DESC) excludes closed or frozen accounts from wealth tier rankings and assigns consecutive ranks without gaps on tied balances. Filtering status in an outer query after ranking in a CTE would distort the rank numbers if closed accounts held high balances. Do not confuse DENSE_RANK() with RANK() when gapless ranking is specified."
};

export default detail;
