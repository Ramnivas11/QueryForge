import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-286",
  "description": "Find course credit counts shared by at least 3 courses.",
  "requiredColumns": [
    "credits",
    "course_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with Duplicate Credits Weighting\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: credits, course_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT credits, COUNT(*) AS course_count FROM courses GROUP BY credits HAVING COUNT(*) >= 3;",
  "hint": "Group courses by credits and keep credit values shared by at least three courses.",
  "explanation": "Grouping the courses table by credits counts how many courses carry each credit load, while HAVING COUNT(*) >= 3 filters to credit tiers shared by three or more courses. Checking >= 3 rather than > 3 ensures tiers with exactly three courses are included. Remember that all non-aggregated columns in SELECT must appear in GROUP BY."
};

export default detail;
