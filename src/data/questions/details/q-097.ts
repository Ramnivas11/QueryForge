import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-097",
  "description": "Select customer first name, product name, review rating, and review comment.",
  "requiredColumns": [
    "first_name",
    "product_name",
    "rating",
    "comment"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Reviews with Product Information\n-- Database: E-Commerce Marketplace | Target Table(s): products, customers, reviews\n-- Required Output Columns: first_name, product_name, rating, comment\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT c.first_name, p.name AS product_name, r.rating, r.comment FROM reviews r INNER JOIN customers c ON r.customer_id = c.customer_id INNER JOIN products p ON r.product_id = p.product_id;",
  "hint": "Chain two joins from reviews to customers and products using their respective foreign keys.",
  "explanation": "The reviews table acts as a bridge connecting customers and products, so joining reviews to customers on customer_id and to products on product_id resolves both author and item attributes in one query. Each inner join follows a foreign-key to primary-key relationship so review rows remain 1-to-1 without duplication. A common mistake is leaving out table prefixes on shared column names, or failing to alias p.name as product_name."
};

export default detail;
