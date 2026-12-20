import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-149",
  "description": "Use a CTE to calculate profit (price minus cost) for each active product, then select name and profit for products with profit above 300.",
  "requiredColumns": [
    "name",
    "profit"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Product Profit Margin CTE\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, profit\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH ProductProfits AS (SELECT name, (price - cost) AS profit FROM products WHERE is_active = 1) SELECT name, profit FROM ProductProfits WHERE profit > 300;",
  "hint": "Filter active products and compute profit inside a CTE, then filter on profit in the outer query.",
  "explanation": "Computing (price - cost) AS profit for rows where is_active = 1 inside a CTE lets the outer query filter WHERE profit > 300 by column alias rather than repeating the arithmetic expression. In standard SQL and SQLite, column aliases declared in a SELECT list cannot always be referenced in the same query block's WHERE clause, so a CTE resolves that scoping limit cleanly. Forgetting is_active = 1 in the CTE is a common mistake that leaks discontinued products."
};

export default detail;
