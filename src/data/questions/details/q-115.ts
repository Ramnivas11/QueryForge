import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-115",
  "description": "Find products that have zero customer reviews.",
  "requiredColumns": [
    "product_id",
    "name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products Without Any Reviews\n-- Database: E-Commerce Marketplace | Target Table(s): products, reviews\n-- Required Output Columns: product_id, name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT p.product_id, p.name FROM products p LEFT JOIN reviews r ON p.product_id = r.product_id WHERE r.review_id IS NULL;",
  "hint": "Left join products to reviews and filter for missing review identifiers.",
  "explanation": "Using a LEFT JOIN from products to reviews preserves every catalog item regardless of feedback volume, then WHERE r.review_id IS NULL selects only products with zero matching reviews. Checking the primary key of the right-hand table for NULL is safer than checking nullable fields like r.comment, which could be NULL even when a rating exists. A correlated NOT EXISTS check against reviews is a clean alternative."
};

export default detail;
