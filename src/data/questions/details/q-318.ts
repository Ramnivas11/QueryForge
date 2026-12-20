import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-318",
  "description": "Select the minimum customer_id for each distinct email address to identify canonical records.",
  "requiredColumns": [
    "customer_id",
    "email"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Canonical Customer IDs by Email\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: customer_id, email\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT MIN(customer_id) AS customer_id, email FROM customers GROUP BY email;",
  "hint": "Group customer rows by email address and pick the lowest customer_id in each group.",
  "explanation": "Grouping the customers table by email collapses duplicate registrations so MIN(customer_id) identifies the earliest canonical record for each address. This aggregation pattern is widely used before issuing a DELETE or deduplication view on user accounts. A common mistake is grouping by both customer_id and email, which leaves duplicates unmerged; alternatively, ROW_NUMBER() OVER (PARTITION BY email ORDER BY customer_id) can also flag non-canonical rows when extra columns must be inspected."
};

export default detail;
