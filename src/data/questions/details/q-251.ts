import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-251",
  "description": "Find the top 2 highest-priced products in each category using a window ranking function in a CTE. Return category_id, name, and price.",
  "requiredColumns": [
    "category_id",
    "name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top 2 Most Expensive Products per Category\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: category_id, name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RankedProducts AS (SELECT category_id, name, price, ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) AS rn FROM products) SELECT category_id, name, price FROM RankedProducts WHERE rn <= 2;",
  "hint": "Partition the products table by category_id and order by price descending inside a CTE, then keep the top two ranks.",
  "explanation": "Wrapping ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) inside a CTE numbers every product from most to least expensive within its category. Filtering the outer query for ranks less than or equal to 2 retrieves up to two products per category without collapsing individual product rows like GROUP BY would. Watch out for ties at the second position: ROW_NUMBER() picks two rows arbitrarily unless you add a deterministic tie-breaker in ORDER BY, whereas DENSE_RANK() would include all tied products."
};

export default detail;
