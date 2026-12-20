import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-250",
  "description": "Divide active products into 4 price quartiles ordered by price ascending as price_quartile. Return name, price, and price_quartile, ordered by price.",
  "requiredColumns": [
    "name",
    "price",
    "price_quartile"
  ],
  "orderMatters": true,
  "orderBy": [
    "price"
  ],
  "starterQuery": "-- Problem: Product Pricing Quartiles (NTILE)\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price, price_quartile\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price, NTILE(4) OVER (ORDER BY price ASC) AS price_quartile FROM products WHERE is_active = 1 ORDER BY price;",
  "hint": "Filter for active products and distribute them into 4 buckets by price ascending using a window bucketing function.",
  "explanation": "Filtering WHERE is_active = 1 narrows the dataset to active products before NTILE(4) OVER (ORDER BY price ASC) splits the sorted rows into four evenly sized quartiles (1 through 4). Placing is_active = 1 in WHERE ensures discontinued items do not distort quartile boundaries. When row count is not divisible by 4, NTILE assigns any remainder rows one extra item to the earliest buckets."
};

export default detail;
