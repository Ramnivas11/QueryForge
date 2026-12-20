import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-151",
  "description": "Create a CTE StudentAvg that calculates the average grade_score for each student_id, then select student_id and avg_score for students with avg_score >= 90.",
  "requiredColumns": [
    "student_id",
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Student Average GPA CTE\n-- Database: Academic University | Target Table(s): students, enrollments\n-- Required Output Columns: student_id, avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH StudentAvg AS (SELECT student_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY student_id) SELECT student_id, avg_score FROM StudentAvg WHERE avg_score >= 90;",
  "hint": "Calculate average grade_score per student_id in a StudentAvg CTE, then filter the outer query for scores of at least 90.",
  "explanation": "Aggregating AVG(grade_score) per student_id inside the StudentAvg CTE exposes avg_score as a regular column that the outer WHERE clause can filter with >= 90. This pattern mirrors writing GROUP BY student_id HAVING AVG(grade_score) >= 90 directly, while keeping the filter condition concise and readable. Watch out for using strictly > instead of >= when threshold 90 should be included."
};

export default detail;
