import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-133",
  "description": "Find students who scored higher than the average score for course 101.",
  "requiredColumns": [
    "student_id",
    "grade_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Students with Above Average Scores in CS101\n-- Database: Academic University | Target Table(s): students, enrollments\n-- Required Output Columns: student_id, grade_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id, grade_score FROM enrollments WHERE course_id = 101 AND grade_score > (SELECT AVG(grade_score) FROM enrollments WHERE course_id = 101);",
  "hint": "Filter enrollments to course 101 and compare grade_score against a scalar subquery computing course 101's average score.",
  "explanation": "Combining course_id = 101 in both the outer WHERE clause and the scalar AVG(grade_score) subquery ensures students in course 101 are compared specifically against their own classmates' average. Omitting the course_id = 101 filter inside the subquery is a frequent mistake that compares course 101 scores against the university-wide mean across all courses. You could also filter course 101 in a CTE and apply AVG(grade_score) OVER ()."
};

export default detail;
