import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-152",
  "description": "Using a CTE named CourseEnrollment, count enrollments per course, then join with courses to display course_code, title, and enroll_count.",
  "requiredColumns": [
    "course_code",
    "title",
    "enroll_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Course Enrollment Counts CTE\n-- Database: Academic University | Target Table(s): courses, enrollments\n-- Required Output Columns: course_code, title, enroll_count\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH CourseEnrollment AS (SELECT course_id, COUNT(*) AS enroll_count FROM enrollments GROUP BY course_id) SELECT c.course_code, c.title, ce.enroll_count FROM courses c JOIN CourseEnrollment ce ON c.course_id = ce.course_id;",
  "hint": "Count enrollments per course_id inside a CourseEnrollment CTE, then join that CTE with courses.",
  "explanation": "Counting enrollments per course_id inside the CourseEnrollment CTE aggregates the many-side table first before joining 1-to-1 with courses to attach course_code and title. Aggregating prior to joining avoids repeating course metadata columns inside GROUP BY and keeps the final SELECT clean. Keep in mind that an INNER JOIN drops courses with zero enrollments; a LEFT JOIN from courses to CourseEnrollment would preserve them."
};

export default detail;
