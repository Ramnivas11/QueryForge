import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-022",
  "description": "Identify products that have a stock_quantity of 0 or a price greater than $2,000.",
  "requiredColumns": [
    "name",
    "price",
    "stock_quantity"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Out-of-Stock or High-Price Products\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price, stock_quantity\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price, stock_quantity FROM products WHERE stock_quantity = 0 OR price > 2000;",
  "hint": "Combine the two product criteria in WHERE using OR so either match qualifies.",
  "explanation": "Using OR between stock_quantity = 0 and price > 2000 returns products that satisfy either condition—out-of-stock items or luxury items over $2,000. Using AND instead of OR is the primary mistake here because an item rarely costs over $2,000 AND has zero stock unless specifically targeting stockouts of expensive goods."
};

export default detail;
