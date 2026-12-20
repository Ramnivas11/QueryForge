import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-130",
  "description": "Find products whose price is greater than the overall catalog average price.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products More Expensive than Average\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);",
  "hint": "Compare each product price against a scalar subquery calculating the overall average price.",
  "explanation": "Because SQL forbids aggregate functions directly inside WHERE (such as WHERE price > AVG(price)), a scalar subquery computes the catalog-wide AVG(price) independently so each product's price can be compared against it. This decouples row filtering from global aggregation cleanly in one query. Alternatively, you could compute AVG(price) OVER () in a CTE and filter in the outer WHERE clause."
};

export default detail;
