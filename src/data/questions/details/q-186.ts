import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-186",
  "description": "Find active products that have a non-null price and positive stock_quantity.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products with Non-Zero Stock\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products WHERE price IS NOT NULL AND stock_quantity > 0;",
  "hint": "Combine a non-null check on price with a positive check on stock_quantity using AND.",
  "explanation": "Combining WHERE price IS NOT NULL AND stock_quantity > 0 confirms every returned product has a valid price and at least one unit in stock. Using IS NOT NULL instead of != NULL is mandatory in SQL three-valued logic because != NULL evaluates to unknown and filters out every row."
};

export default detail;
