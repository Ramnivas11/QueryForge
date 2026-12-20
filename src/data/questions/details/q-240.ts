import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-240",
  "description": "Find all unique actor countries combined with 'UK' using UNION.",
  "requiredColumns": [
    "country"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actor Countries Union with UK\n-- Database: Cinema & Streaming Platform | Target Table(s): actors\n-- Required Output Columns: country\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT country FROM actors UNION SELECT 'UK' AS country;",
  "hint": "Combine actor countries with a literal 'UK' SELECT using UNION.",
  "explanation": "UNION appends the literal string 'UK' to the set of countries from actors while removing duplicates so 'UK' appears only once even if actors already come from the UK. Both queries project a single string column, and the first query sets the column name (country). Switching to UNION ALL would emit 'UK' as an extra duplicate row whenever UK actors already exist."
};

export default detail;
