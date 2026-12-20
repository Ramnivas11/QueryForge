import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-100",
  "description": "List txn_id, customer_name, merchant_name, and transaction amount for transactions that have a merchant.",
  "requiredColumns": [
    "txn_id",
    "customer_name",
    "merchant_name",
    "amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Transactions with Merchant and Account Info\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts, merchants, transactions\n-- Required Output Columns: txn_id, customer_name, merchant_name, amount\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT t.txn_id, a.customer_name, m.merchant_name, t.amount FROM transactions t INNER JOIN accounts a ON t.account_id = a.account_id INNER JOIN merchants m ON t.merchant_id = m.merchant_id;",
  "hint": "Join transactions to accounts and merchants so transactions without a merchant_id are excluded automatically.",
  "explanation": "Using INNER JOIN from transactions to both accounts (on account_id) and merchants (on merchant_id) simultaneously enriches account customer names and filters out peer-to-peer or ATM transfers where merchant_id is NULL. Because NULL never matches any merchant primary key in an INNER JOIN, merchant-less transactions drop out cleanly without needing an extra WHERE filter. Switching the merchants join to LEFT JOIN would wrongly retain non-merchant transactions with NULL merchant_name."
};

export default detail;
