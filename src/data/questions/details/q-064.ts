import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-064",
  "description": "Find the average grade_score across all enrollments.",
  "requiredColumns": [
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Student Grade Score\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT AVG(grade_score) AS avg_score FROM enrollments;",
  "hint": "Aggregate grade_score across the enrollments table with AVG().",
  "explanation": "Applying AVG(grade_score) over enrollments returns the institution-wide average grade score as avg_score. AVG() divides the sum of non-null grade_score values by the count of non-null scores, ignoring any ungraded NULL entries automatically."
};

export default detail;
