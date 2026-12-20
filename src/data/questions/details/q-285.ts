import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-285",
  "description": "Identify any student who enrolled in the same course more than once across different terms.",
  "requiredColumns": [
    "student_id",
    "course_id",
    "enroll_times"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Students Enrolled in Same Course Multiple Times\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: student_id, course_id, enroll_times\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id, course_id, COUNT(*) AS enroll_times FROM enrollments GROUP BY student_id, course_id HAVING COUNT(*) > 1;",
  "hint": "Group enrollments by both student_id and course_id, then filter for groups exceeding one row.",
  "explanation": "Grouping enrollments by the composite key (student_id, course_id) counts how many times each student registered for the same course across terms, and HAVING COUNT(*) > 1 flags repeat enrollments or retakes. Grouping by student_id alone would only count total courses taken per student instead of repeated pairs. An alternative approach uses a correlated EXISTS check comparing differing term or enrollment_id values."
};

export default detail;
