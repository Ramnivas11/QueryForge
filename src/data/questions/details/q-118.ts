import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-118",
  "description": "Find bank accounts that have never had any transactions recorded.",
  "requiredColumns": [
    "account_id",
    "customer_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Accounts Without Any Transactions\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts, transactions\n-- Required Output Columns: account_id, customer_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT a.account_id, a.customer_name FROM accounts a LEFT JOIN transactions t ON a.account_id = t.account_id WHERE t.txn_id IS NULL;",
  "hint": "Left join accounts to transactions and filter for null transaction keys.",
  "explanation": "A LEFT JOIN from accounts to transactions on account_id keeps dormant bank accounts alongside active ones, and WHERE t.txn_id IS NULL filters strictly to accounts with zero recorded activity. Remember to test the transaction table's primary key (t.txn_id) rather than an optional column like t.merchant_id, which is legitimately NULL on non-merchant transfers. NOT EXISTS against transactions is an equivalent alternative."
};

export default detail;
