import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-044",
  "description": "Find the top 5 highest student grade scores in enrollments, ordered by grade_score descending.",
  "requiredColumns": [
    "student_id",
    "course_id",
    "grade_score"
  ],
  "orderMatters": true,
  "orderBy": [
    "grade_score"
  ],
  "starterQuery": "-- Problem: Highest Scoring Enrollments\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: student_id, course_id, grade_score\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id, course_id, grade_score FROM enrollments ORDER BY grade_score DESC LIMIT 5;",
  "hint": "Sort enrollments by grade_score highest-first and limit output to 5 rows.",
  "explanation": "ORDER BY grade_score DESC LIMIT 5 orders all enrollment records from highest exam score downward and returns the top five rows. Projecting student_id, course_id, and grade_score keeps the leaderboard concise without needing joins. Omitting DESC is the primary error that returns the five lowest scores."
};

export default detail;
