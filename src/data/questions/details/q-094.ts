import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-094",
  "description": "List product name, price, and category_name by joining products with categories.",
  "requiredColumns": [
    "name",
    "category_name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products with Category Name\n-- Database: E-Commerce Marketplace | Target Table(s): categories, products\n-- Required Output Columns: name, category_name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT p.name, c.category_name, p.price FROM products p INNER JOIN categories c ON p.category_id = c.category_id;",
  "hint": "Join products with categories using category_id.",
  "explanation": "Joining products (p) to categories (c) via INNER JOIN ON p.category_id = c.category_id resolves each product's numeric category_id into its readable category_name. Table aliases keep the SELECT and ON clauses concise and unambiguous. Forgetting the ON join condition creates a cross join multiplying every product by every category."
};

export default detail;
