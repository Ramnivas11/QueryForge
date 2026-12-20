import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-269",
  "description": "Compute the expanding running average price of products ordered by product_id within each category_id as running_avg. Return category_id, product_id, price, and running_avg.",
  "requiredColumns": [
    "category_id",
    "product_id",
    "price",
    "running_avg"
  ],
  "orderMatters": true,
  "orderBy": [
    "category_id",
    "product_id"
  ],
  "starterQuery": "-- Problem: Running Average Product Price in Category\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: category_id, product_id, price, running_avg\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT category_id, product_id, price, AVG(price) OVER (PARTITION BY category_id ORDER BY product_id) AS running_avg FROM products ORDER BY category_id, product_id;",
  "hint": "Use an expanding AVG() window partitioned by category_id and ordered by product_id.",
  "explanation": "Combining PARTITION BY category_id with ORDER BY product_id inside AVG(price) OVER (...) calculates a running average price within each category that resets whenever category_id changes. Because product_id is unique, each new product incrementally updates the category's expanding mean rather than producing a single category-wide average. Leaving out ORDER BY inside OVER() is a common mistake that returns the overall category average on every row."
};

export default detail;
