import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-241",
  "description": "List all countries where authors live combined with publisher cities using UNION.",
  "requiredColumns": [
    "location_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Author Countries and Publisher Cities\n-- Database: Public Library Network | Target Table(s): publishers, authors\n-- Required Output Columns: location_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT country AS location_name FROM authors UNION SELECT city AS location_name FROM publishers;",
  "hint": "Stack author countries and publisher cities into a single aliased column using UNION.",
  "explanation": "UNION merges geographical values from authors.country and publishers.city into one deduplicated column named location_name (set by the first SELECT alias). Using UNION ensures cities and countries sharing the same name (such as Singapore) appear once. Remember both SELECT statements must match in column count and compatible data types."
};

export default detail;
