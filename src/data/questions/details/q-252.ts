import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-252",
  "description": "Rank students by grade_score descending (allowing gaps on ties) within each course_id as course_rank. Return course_id, student_id, grade_score, and course_rank, ordered by course_id and course_rank.",
  "requiredColumns": [
    "course_id",
    "student_id",
    "grade_score",
    "course_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "course_id",
    "course_rank"
  ],
  "starterQuery": "-- Problem: Student Rank in Course by Score\n-- Database: Academic University | Target Table(s): students, enrollments\n-- Required Output Columns: course_id, student_id, grade_score, course_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_id, student_id, grade_score, RANK() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS course_rank FROM enrollments ORDER BY course_id, course_rank;",
  "hint": "Use a window ranking function allowing gaps, partitioned by course_id and ordered by grade_score descending.",
  "explanation": "RANK() OVER (PARTITION BY course_id ORDER BY grade_score DESC) evaluates class standings independently inside each course_id partition while preserving gaps on tied scores (such as 1, 2, 2, 4). Ordering the result by course_id and course_rank groups each class's standings together cleanly. Using DENSE_RANK() instead is a common mistake when standard competition rank gaps are expected."
};

export default detail;
