import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-170",
  "description": "Categorize courses: 'Heavy' if credits >= 4, else 'Standard'. Return title, credits, and credit_load.",
  "requiredColumns": [
    "title",
    "credits",
    "credit_load"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Course Credit Load Label\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: title, credits, credit_load\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, credits, CASE WHEN credits >= 4 THEN 'Heavy' ELSE 'Standard' END AS credit_load FROM courses;",
  "hint": "Classify courses into Heavy or Standard using a CASE expression on the credits column.",
  "explanation": "A searched CASE expression inspects each course's credits value and labels rows with 4 or more credits as 'Heavy', assigning 'Standard' to all remaining rows via ELSE. Keeping the condition >= 4 handles 4-credit and higher-credit labs or seminars cleanly without listing specific integers. Forgetting the AS credit_load column alias or writing > 4 instead of >= 4 are the two most common mistakes."
};

export default detail;
