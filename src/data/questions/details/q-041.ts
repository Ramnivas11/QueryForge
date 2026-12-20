import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-041",
  "description": "Find the 3 lowest priced active products, ordered by price ascending.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": true,
  "orderBy": [
    "price"
  ],
  "starterQuery": "-- Problem: Cheapest Active Products\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products WHERE is_active = 1 ORDER BY price ASC LIMIT 3;",
  "hint": "Filter for active products first, then sort by price ascending and limit to 3 rows.",
  "explanation": "Applying WHERE is_active = 1 narrows the catalog to active items before ORDER BY price ASC LIMIT 3 selects the three least expensive active products. Remember SQL clause order: WHERE always precedes ORDER BY, and ORDER BY precedes LIMIT. Forgetting is_active = 1 lets discontinued items slip into the top three."
};

export default detail;
