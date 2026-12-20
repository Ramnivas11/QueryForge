import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-172",
  "description": "Label accounts: 'VIP' if balance >= 100000, 'Healthy' if balance >= 10000, else 'Low Balance'. Return customer_name, balance, and health_status.",
  "requiredColumns": [
    "customer_name",
    "balance",
    "health_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Account Balance Health Check\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: customer_name, balance, health_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_name, balance, CASE WHEN balance >= 100000 THEN 'VIP' WHEN balance >= 10000 THEN 'Healthy' ELSE 'Low Balance' END AS health_status FROM accounts;",
  "hint": "Order balance comparisons from the 100,000 VIP tier down to 10,000 inside a searched CASE expression.",
  "explanation": "Because CASE stops at the first matching WHEN clause, testing balance >= 100000 before balance >= 10000 cleanly segments VIP, Healthy, and Low Balance accounts without needing BETWEEN bounds. Putting the 10,000 branch first would misclassify six-figure balances as Healthy unless you added an upper bound. Verify strict column aliasing as health_status so the result matches required columns."
};

export default detail;
