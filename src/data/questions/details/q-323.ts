import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-323",
  "description": "Find course IDs that have at least 2 enrollments from students whose major is Computer Science.",
  "requiredColumns": [
    "course_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with Multiple CS Student Enrollments\n-- Database: Academic University | Target Table(s): students, enrollments\n-- Required Output Columns: course_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT e.course_id FROM enrollments e JOIN students s ON e.student_id = s.student_id WHERE s.major = 'Computer Science' GROUP BY e.course_id HAVING COUNT(DISTINCT s.student_id) >= 2;",
  "hint": "Join enrollments with Computer Science students, group by course_id, and filter on distinct student count.",
  "explanation": "Joining enrollments to students and filtering WHERE s.major = 'Computer Science' isolates enrollments belonging to CS majors before grouping by course_id. Applying HAVING COUNT(DISTINCT s.student_id) >= 2 ensures at least two separate CS students took each returned course. Forgetting DISTINCT inside COUNT() is a common mistake if a student retook a course across terms, while filtering HAVING after grouping without WHERE would mix in non-CS enrollments."
};

export default detail;
