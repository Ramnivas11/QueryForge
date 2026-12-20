import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-188",
  "description": "Select enrollment_id and grade_score for enrollments that have a non-null grade_score.",
  "requiredColumns": [
    "enrollment_id",
    "grade_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Student Enrollment Scores Not Null\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: enrollment_id, grade_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT enrollment_id, grade_score FROM enrollments WHERE grade_score IS NOT NULL;",
  "hint": "Filter enrollments to graded records using IS NOT NULL on grade_score.",
  "explanation": "Filtering WHERE grade_score IS NOT NULL excludes ungraded or in-progress enrollments so only records with a recorded grade_score appear. Remember that in SQL, IS NOT NULL is required rather than <> NULL or != NULL, both of which evaluate to unknown."
};

export default detail;
