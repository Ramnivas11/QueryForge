import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-154",
  "description": "Using a CTE, find merchants with total transaction sum exceeding $1,000, then display merchant_name and total_amount.",
  "requiredColumns": [
    "merchant_name",
    "total_amount"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High Volume Merchants CTE\n-- Database: Fintech & Banking Transactions | Target Table(s): merchants, transactions\n-- Required Output Columns: merchant_name, total_amount\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH MerchTotals AS (SELECT merchant_id, SUM(amount) AS total_amount FROM transactions WHERE merchant_id IS NOT NULL GROUP BY merchant_id HAVING SUM(amount) > 1000) SELECT m.merchant_name, mt.total_amount FROM merchants m JOIN MerchTotals mt ON m.merchant_id = mt.merchant_id;",
  "hint": "Exclude null merchant_ids and filter high-volume merchants in a CTE, then join with merchants for their names.",
  "explanation": "Inside the CTE, filtering WHERE merchant_id IS NOT NULL removes non-merchant transfers before grouping by merchant_id and applying HAVING SUM(amount) > 1000. Joining the resulting CTE to merchants on merchant_id retrieves merchant_name cleanly without having to group by merchant attributes. Alternatively, you could omit HAVING inside the CTE and filter total_amount > 1000 in the outer WHERE clause."
};

export default detail;
