import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-005",
  "description": "List all unique countries where our customers reside.",
  "requiredColumns": [
    "country"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Geographic Directory\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: country\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT DISTINCT country FROM customers;",
  "hint": "Apply the DISTINCT keyword to the country column from customers.",
  "explanation": "Adding DISTINCT immediately after SELECT deduplicates repeated country strings from the customers table so each country appears only once in the output. Without DISTINCT, customers living in the same country would produce duplicate rows. An alternative that produces the same unique list is SELECT country FROM customers GROUP BY country, which is handy if you also decide to add a count later."
};

export default detail;
