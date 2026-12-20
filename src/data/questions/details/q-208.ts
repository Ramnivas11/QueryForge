import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-208",
  "description": "Display actor_name and their first character as initial.",
  "requiredColumns": [
    "actor_name",
    "initial"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actor Initials Combination\n-- Database: Cinema & Streaming Platform | Target Table(s): actors\n-- Required Output Columns: actor_name, initial\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT actor_name, SUBSTR(actor_name, 1, 1) AS initial FROM actors;",
  "hint": "Extract the single leading character from actor_name using SUBSTR().",
  "explanation": "SUBSTR(actor_name, 1, 1) takes one character starting at position 1 to produce each actor's first initial. Using 0 as the start index or omitting the length parameter (which returns the rest of the string) are common mistakes with SUBSTR(). This pattern is useful for alphabetical indexing and avatar badges."
};

export default detail;
