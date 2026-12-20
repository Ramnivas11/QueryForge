import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-054",
  "description": "Select the top 3 suppliers ordered by rating descending.",
  "requiredColumns": [
    "supplier_name",
    "country",
    "rating"
  ],
  "orderMatters": true,
  "orderBy": [
    "rating"
  ],
  "starterQuery": "-- Problem: Top Rated Suppliers\n-- Database: Supply Chain & Logistics | Target Table(s): suppliers\n-- Required Output Columns: supplier_name, country, rating\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT supplier_name, country, rating FROM suppliers ORDER BY rating DESC LIMIT 3;",
  "hint": "Sort suppliers by rating descending and limit to the top 3 rows.",
  "explanation": "Using ORDER BY rating DESC LIMIT 3 surfaces the three highest-rated vendor partners alongside supplier_name, country, and rating. Leaving out DESC ranks lowest-rated suppliers first."
};

export default detail;
