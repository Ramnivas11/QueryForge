import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-137",
  "description": "Find merchant names that have processed at least one transaction over $1,000 using EXISTS.",
  "requiredColumns": [
    "merchant_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Merchants with Single Transaction Exceeding 1000\n-- Database: Fintech & Banking Transactions | Target Table(s): merchants, transactions\n-- Required Output Columns: merchant_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.merchant_name FROM merchants m WHERE EXISTS (SELECT 1 FROM transactions t WHERE t.merchant_id = m.merchant_id AND t.amount > 1000);",
  "hint": "Use a correlated EXISTS subquery on transactions checking matching merchant_id and amount over 1000.",
  "explanation": "Checking WHERE EXISTS against transactions correlated on t.merchant_id = m.merchant_id and t.amount > 1000 identifies qualifying merchants without duplicating merchants that processed multiple large charges. EXISTS also short-circuits on the first matching transaction, making it well suited for semi-join existence checks. Joining merchants and transactions directly without DISTINCT or GROUP BY would return a merchant name once per qualifying transaction."
};

export default detail;
