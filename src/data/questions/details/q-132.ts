import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-132",
  "description": "Find customers who have written more than 1 review using a subquery.",
  "requiredColumns": [
    "customer_id",
    "first_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers with Multiple Reviews\n-- Database: E-Commerce Marketplace | Target Table(s): customers, reviews\n-- Required Output Columns: customer_id, first_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id, first_name FROM customers WHERE customer_id IN (SELECT customer_id FROM reviews GROUP BY customer_id HAVING COUNT(*) > 1);",
  "hint": "Use an IN subquery over reviews grouped by customer_id with a HAVING count filter.",
  "explanation": "The inner subquery groups reviews by customer_id and applies HAVING COUNT(*) > 1 to isolate repeat reviewers, feeding those IDs into the outer WHERE customer_id IN (...) check. Separating the aggregation into a subquery keeps the outer customer projection simple without needing GROUP BY on customer columns. Alternatively, joining customers to reviews, grouping by customer_id and first_name, and applying HAVING works as well."
};

export default detail;
