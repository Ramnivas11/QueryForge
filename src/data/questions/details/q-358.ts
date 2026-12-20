import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-358",
  "description": "For each enrolled student, calculate total_credits and credit-weighted average grade_score rounded to 2 decimal places as weighted_avg_score. Return student_id, first_name, last_name, total_credits, and weighted_avg_score ordered by weighted_avg_score descending and student_id ascending.",
  "requiredColumns": [
    "student_id",
    "first_name",
    "last_name",
    "total_credits",
    "weighted_avg_score"
  ],
  "orderMatters": true,
  "orderBy": [
    "weighted_avg_score",
    "student_id"
  ],
  "starterQuery": "-- University Registrar SQL: Credit-Weighted Student Average\nSELECT s.student_id, s.first_name, s.last_name\nFROM students s\nJOIN enrollments e ON s.student_id = e.student_id\nJOIN courses c ON e.course_id = c.course_id;",
  "solutionQuery": "SELECT\n  s.student_id,\n  s.first_name,\n  s.last_name,\n  SUM(c.credits) AS total_credits,\n  ROUND(SUM(e.grade_score * c.credits) * 1.0 / SUM(c.credits), 2) AS weighted_avg_score\nFROM students s\nJOIN enrollments e ON s.student_id = e.student_id\nJOIN courses c ON e.course_id = c.course_id\nGROUP BY s.student_id, s.first_name, s.last_name\nORDER BY weighted_avg_score DESC, s.student_id ASC;",
  "hint": "Join students, enrollments, and courses, weight each grade_score by course credits inside SUM(), and divide by total credits.",
  "explanation": "Joining students, enrollments, and courses brings each course's credit weight alongside grade_score so SUM(e.grade_score * c.credits) * 1.0 / SUM(c.credits) computes a true credit-weighted average. Multiplying the numerator by 1.0 prevents integer truncation if both operands are integers, and grouping by student_id, first_name, and last_name produces one summary row per enrolled student. Using AVG(e.grade_score) is a common mistake that treats 1-credit and 4-credit courses equally.",
  "scenario": "The Registrar’s office calculates each student’s credit-weighted numerical average across all completed course enrollments."
};

export default detail;
