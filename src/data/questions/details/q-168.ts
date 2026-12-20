import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-168",
  "description": "Label student enrollments: 'Pass' if grade_score >= 80, else 'Review Needed'. Return student_id, course_id, grade_score, and pass_status.",
  "requiredColumns": [
    "student_id",
    "course_id",
    "grade_score",
    "pass_status"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Grade Pass Fail Status\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: student_id, course_id, grade_score, pass_status\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT student_id, course_id, grade_score, CASE WHEN grade_score >= 80 THEN 'Pass' ELSE 'Review Needed' END AS pass_status FROM enrollments;",
  "hint": "Use a binary searched CASE expression comparing grade_score against the 80-point passing threshold.",
  "explanation": "A binary searched CASE expression classifies every enrollment row as 'Pass' when grade_score >= 80 and 'Review Needed' otherwise. Using CASE in SELECT preserves individual student and course rows while adding a computed status column. Watch out for using strictly > 80 instead of >= 80, which mislabels borderline scores of exactly 80, or using SQLite's non-standard IIF() instead of portable ANSI CASE."
};

export default detail;
