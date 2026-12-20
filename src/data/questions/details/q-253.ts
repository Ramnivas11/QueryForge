import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-253",
  "description": "Find the single highest-scoring student in each course using a window ranking function. Return course_id, student_id, and grade_score.",
  "requiredColumns": [
    "course_id",
    "student_id",
    "grade_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Student in Each Course\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: course_id, student_id, grade_score\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH ClassRank AS (SELECT course_id, student_id, grade_score, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY grade_score DESC) AS rn FROM enrollments) SELECT course_id, student_id, grade_score FROM ClassRank WHERE rn = 1;",
  "hint": "Rank enrollments per course_id by grade_score descending in a CTE, then select only rank 1.",
  "explanation": "Using ROW_NUMBER() with PARTITION BY course_id and ORDER BY grade_score DESC assigns rank 1 to the highest score in each course while preserving the associated student_id. Because SQL evaluates window functions after WHERE, the ranking must live in a CTE or derived table before filtering for the top row. An alternative approach uses a correlated subquery comparing grade_score to the course MAX(grade_score), which returns all tied top scorers instead of breaking ties to one student."
};

export default detail;
