import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-357",
  "description": "Identify the single highest-scoring student in each course (breaking ties by lowest student_id). Return course_code, title, first_name, last_name, and grade_score ordered by course_code ascending.",
  "requiredColumns": [
    "course_code",
    "title",
    "first_name",
    "last_name",
    "grade_score"
  ],
  "orderMatters": true,
  "orderBy": [
    "course_code"
  ],
  "starterQuery": "-- Academic Registry SQL: Top Student per Course\nWITH RankedEnrollments AS (\n  SELECT\n    c.course_code, c.title, s.first_name, s.last_name, e.grade_score\n    -- TODO: Add ranking partitioned by course_id\n  FROM enrollments e\n  JOIN students s ON e.student_id = s.student_id\n  JOIN courses c ON e.course_id = c.course_id\n)\nSELECT * FROM RankedEnrollments;",
  "solutionQuery": "WITH RankedEnrollments AS (\n  SELECT\n    c.course_code,\n    c.title,\n    s.first_name,\n    s.last_name,\n    e.grade_score,\n    ROW_NUMBER() OVER (\n      PARTITION BY e.course_id\n      ORDER BY e.grade_score DESC, e.student_id ASC\n    ) AS rn\n  FROM enrollments e\n  JOIN students s ON e.student_id = s.student_id\n  JOIN courses c ON e.course_id = c.course_id\n)\nSELECT\n  course_code,\n  title,\n  first_name,\n  last_name,\n  grade_score\nFROM RankedEnrollments\nWHERE rn = 1\nORDER BY course_code ASC;",
  "hint": "Use a window row-numbering function partitioned by course with grade descending and student_id ascending as a tie-breaker, then pick rank 1.",
  "explanation": "This top-1-per-group query uses ROW_NUMBER() OVER (PARTITION BY e.course_id ORDER BY e.grade_score DESC, e.student_id ASC) inside a CTE after joining enrollments, students, and courses. Adding e.student_id ASC as a secondary sort key inside OVER() guarantees deterministic tie-breaking, and the outer WHERE clause isolates rn = 1. Using RANK() instead of ROW_NUMBER() is a common mistake here because it returns multiple winners on tied top scores, violating the single-valedictorian requirement.",
  "scenario": "Academic deans want to award a course citation to the single highest-scoring student enrollment in each university course."
};

export default detail;
