import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-040",
  "description": "Find the top 5 most expensive products in our catalog, ordered by price descending.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": true,
  "orderBy": [
    "price"
  ],
  "starterQuery": "-- Problem: Most Expensive Products\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products ORDER BY price DESC LIMIT 5;",
  "hint": "Sort products from highest price to lowest and keep the first 5 rows.",
  "explanation": "ORDER BY price DESC LIMIT 5 ranks products from priciest to least expensive and returns the top five catalog items. Always put ORDER BY before LIMIT—placing LIMIT in a subquery before sorting or omitting DESC produces incorrect results. Remember this includes inactive products too unless filtered."
};

export default detail;
