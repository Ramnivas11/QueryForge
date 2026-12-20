import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-077",
  "description": "Find the number of products and the average price in each category_id.",
  "requiredColumns": [
    "category_id",
    "product_count",
    "avg_price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Product Count by Category\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: category_id, product_count, avg_price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT category_id, COUNT(*) AS product_count, AVG(price) AS avg_price FROM products GROUP BY category_id;",
  "hint": "Group the products table by category_id and compute both COUNT(*) and AVG(price) in the SELECT list.",
  "explanation": "Using GROUP BY category_id lets SQL compute multiple summary metrics—COUNT(*) for product_count and AVG(price) for avg_price—over each category partition in a single pass. All non-aggregated columns in SELECT must appear in GROUP BY under standard SQL rules. Note that unlike COUNT(*), AVG(price) automatically ignores NULL prices, whereas filtering by individual price should happen in WHERE if needed."
};

export default detail;
