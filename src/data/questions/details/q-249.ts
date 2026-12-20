import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-249",
  "description": "Rank products by price descending without gaps on ties within each category_id as cat_price_rank. Return category_id, name, price, and cat_price_rank, ordered by category_id and cat_price_rank.",
  "requiredColumns": [
    "category_id",
    "name",
    "price",
    "cat_price_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "category_id",
    "cat_price_rank"
  ],
  "starterQuery": "-- Problem: Product Price Rank in Category\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: category_id, name, price, cat_price_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT category_id, name, price, DENSE_RANK() OVER (PARTITION BY category_id ORDER BY price DESC) AS cat_price_rank FROM products ORDER BY category_id, cat_price_rank;",
  "hint": "Apply a gapless window ranking function partitioned by category_id and ordered by price descending.",
  "explanation": "Partitioning DENSE_RANK() by category_id and ordering by price descending ranks products within each category without leaving gaps when two products share the exact same price. Ordering the outer SELECT by category_id and cat_price_rank displays each category's price hierarchy cleanly. A common mistake is using RANK() (which leaves gaps on ties) or forgetting PARTITION BY category_id (which ranks globally across the catalog)."
};

export default detail;
