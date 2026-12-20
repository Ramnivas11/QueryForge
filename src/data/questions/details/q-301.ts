import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-301",
  "description": "For each active product, calculate the gross profit margin percentage ((price minus cost) divided by price, times 100) rounded to 2 decimal places as margin_pct. Return name and margin_pct.",
  "requiredColumns": [
    "name",
    "margin_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Product Profit Margin Percentage\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, margin_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, ROUND(((price - cost) / price) * 100, 2) AS margin_pct FROM products WHERE is_active = 1;",
  "hint": "Filter active products, subtract cost from price, divide by price, multiply by 100, and round to 2 decimals.",
  "explanation": "Filtering WHERE is_active = 1 focuses margin analysis on active products while ROUND(((price - cost) / price) * 100, 2) expresses gross profit as a percentage of selling price. Pay close attention to the denominator: gross margin divides by price, whereas markup divides by cost—swapping the denominator is a very common finance-SQL mistake. Wrapping (price - cost) in parentheses guarantees subtraction runs before division."
};

export default detail;
