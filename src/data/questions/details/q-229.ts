import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-229",
  "description": "Find all unique office cities across departments combined with 'Chicago' using UNION, returned as city_name.",
  "requiredColumns": [
    "city_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: All Unique Office and Department Cities\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: city_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT location AS city_name FROM departments UNION SELECT 'Chicago' AS city_name;",
  "hint": "Combine department locations and the literal 'Chicago' row using the deduplicating set UNION operator.",
  "explanation": "The UNION set operator merges the location column from departments with a literal row 'Chicago' and automatically eliminates duplicates if Chicago is already a department location. Both SELECT branches must project the same number of columns with compatible types, and the column alias (city_name) from the first query sets the output header. Using UNION ALL instead would emit 'Chicago' twice if a department is already based there."
};

export default detail;
