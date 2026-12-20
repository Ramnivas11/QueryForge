import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-042",
  "description": "Paginate through products: fetch 3 products skipping the first 3 products, ordered by product_id ascending.",
  "requiredColumns": [
    "product_id",
    "name",
    "price"
  ],
  "orderMatters": true,
  "orderBy": [
    "product_id"
  ],
  "starterQuery": "-- Problem: Product Pagination Offset\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: product_id, name, price\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT product_id, name, price FROM products ORDER BY product_id ASC LIMIT 3 OFFSET 3;",
  "hint": "Sort products by product_id ascending and pair LIMIT 3 with OFFSET 3 to fetch page two.",
  "explanation": "Offset pagination pairs ORDER BY product_id ASC with LIMIT 3 OFFSET 3 so the database skips the first three products and returns rows 4 through 6. Always specify a deterministic ORDER BY whenever using LIMIT and OFFSET, because row order without ORDER BY is not guaranteed across queries. Note that on large tables, keyset pagination (WHERE product_id > last_seen_id LIMIT 3) scales better than high OFFSET values."
};

export default detail;
