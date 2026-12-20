import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-153",
  "description": "Using a CTE named DebitStats, calculate total debits per account_id, then join with accounts to return customer_name and total_debits.",
  "requiredColumns": [
    "customer_name",
    "total_debits"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Account Total Debits CTE\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts, transactions\n-- Required Output Columns: customer_name, total_debits\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH DebitStats AS (SELECT account_id, SUM(amount) AS total_debits FROM transactions WHERE txn_type = 'Debit' GROUP BY account_id) SELECT a.customer_name, ds.total_debits FROM accounts a JOIN DebitStats ds ON a.account_id = ds.account_id;",
  "hint": "Filter transactions for Debit entries and sum amounts per account_id inside a DebitStats CTE, then join to accounts.",
  "explanation": "Filtering WHERE txn_type = 'Debit' and grouping by account_id inside DebitStats isolates spending totals before joining with accounts to display customer_name and total_debits. Filtering txn_type inside the CTE keeps credit deposits out of debit totals without complicating the outer join. Note that accounts with zero debit transactions are omitted by an INNER JOIN; use a LEFT JOIN with COALESCE if zero-debit accounts must also appear."
};

export default detail;
