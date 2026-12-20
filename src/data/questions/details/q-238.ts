import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-238",
  "description": "Find customer names who hold both a 'Checking' and a 'Savings' account using INTERSECT.",
  "requiredColumns": [
    "customer_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Accounts with Both Checking and Savings (INTERSECT)\n-- Database: Fintech & Banking Transactions | Target Table(s): accounts\n-- Required Output Columns: customer_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_name FROM accounts WHERE account_type = 'Checking' INTERSECT SELECT customer_name FROM accounts WHERE account_type = 'Savings';",
  "hint": "Use the set-intersection operator INTERSECT between Checking and Savings customer_name queries.",
  "explanation": "INTERSECT compares two separate SELECT queries on accounts—one filtered to Checking and one to Savings—returning only customer names present in both result sets. Because INTERSECT automatically deduplicates results, multiple Checking accounts under the same name still produce one row. An inner self-join on customer_name with DISTINCT or a GROUP BY HAVING COUNT(DISTINCT account_type) = 2 check are common alternatives."
};

export default detail;
