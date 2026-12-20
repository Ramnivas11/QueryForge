import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-284",
  "description": "Find country and city pairs that have more than 1 registered customer.",
  "requiredColumns": [
    "country",
    "city",
    "customer_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers with Identical Country and City\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: country, city, customer_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT country, city, COUNT(*) AS customer_count FROM customers GROUP BY country, city HAVING COUNT(*) > 1;",
  "hint": "Group customers by the composite pair of country and city, then filter groups with more than one customer.",
  "explanation": "Composite grouping with GROUP BY country, city treats each unique city-and-country combination as a distinct bucket, avoiding false merges between same-named cities in different countries (such as Springfield or Paris). Applying HAVING COUNT(*) > 1 then isolates geographic clusters with multiple registered customers. Grouping solely by city is a common bug when city names repeat internationally."
};

export default detail;
