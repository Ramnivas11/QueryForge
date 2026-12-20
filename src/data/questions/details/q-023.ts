import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-023",
  "description": "Select customer first name, last name, and country for customers living in USA or Canada.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "country"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customers in North America\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: first_name, last_name, country\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, country FROM customers WHERE country IN ('USA', 'Canada');",
  "hint": "Filter customers using an IN list containing 'USA' and 'Canada'.",
  "explanation": "WHERE country IN ('USA', 'Canada') matches customers living in either country in one compact predicate while selecting first_name, last_name, and country. An equivalent alternative uses OR (country = 'USA' OR country = 'Canada'), whereas writing AND between two mutually exclusive country values always yields an empty set."
};

export default detail;
