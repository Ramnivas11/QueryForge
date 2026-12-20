import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-006",
  "description": "Select product names and prices for products costing strictly less than $500.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Products Priced Under 500\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products WHERE price < 500;",
  "hint": "Project name and price from products with a strictly less-than filter on price.",
  "explanation": "Selecting name and price from products with WHERE price < 500 applies a numeric inequality filter to return only items priced strictly under 500. Checking < rather than <= ensures a product priced at exactly 500.00 is excluded as requested. Remember to project only the two requested columns instead of using SELECT *."
};

export default detail;
