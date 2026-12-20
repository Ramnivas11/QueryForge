import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-359",
  "description": "For students enrolled in both 'Fall 2022' and 'Spring 2023', compute fall_avg (average grade_score in Fall 2022, rounded to 2 decimals), spring_avg (average grade_score in Spring 2023, rounded to 2 decimals), and score_delta (spring_avg minus fall_avg, rounded to 2 decimals). Return student_id, fall_avg, spring_avg, and score_delta ordered by score_delta descending and student_id ascending.",
  "requiredColumns": [
    "student_id",
    "fall_avg",
    "spring_avg",
    "score_delta"
  ],
  "orderMatters": true,
  "orderBy": [
    "score_delta",
    "student_id"
  ],
  "starterQuery": "-- Academic Progression SQL: Fall 2022 vs Spring 2023\nWITH TermAverages AS (\n  SELECT student_id\n  -- TODO: Compute Fall 2022 and Spring 2023 average scores per student\n  FROM enrollments\n  GROUP BY student_id\n)\nSELECT * FROM TermAverages;",
  "solutionQuery": "WITH TermAverages AS (\n  SELECT\n    student_id,\n    ROUND(AVG(CASE WHEN term = 'Fall 2022' THEN grade_score END), 2) AS fall_avg,\n    ROUND(AVG(CASE WHEN term = 'Spring 2023' THEN grade_score END), 2) AS spring_avg\n  FROM enrollments\n  GROUP BY student_id\n)\nSELECT\n  student_id,\n  fall_avg,\n  spring_avg,\n  ROUND(spring_avg - fall_avg, 2) AS score_delta\nFROM TermAverages\nWHERE fall_avg IS NOT NULL\n  AND spring_avg IS NOT NULL\nORDER BY score_delta DESC, student_id ASC;",
  "hint": "Pivot Fall 2022 and Spring 2023 average scores into separate columns per student using conditional aggregation, then keep students with both terms.",
  "explanation": "Inside a CTE, conditional aggregation with AVG(CASE WHEN term = ... THEN grade_score END) pivots term-specific averages into fall_avg and spring_avg columns in a single scan over enrollments. Filtering the outer query where both fall_avg and spring_avg are NOT NULL keeps only students enrolled in both terms before subtracting for score_delta. A common pitfall is putting ELSE 0 inside CASE WHEN, which drags down averages with fake zero scores instead of letting AVG() ignore NULLs.",
  "scenario": "Academic advisors want to compare each student’s average score in Fall 2022 against their average score in Spring 2023 to measure academic momentum."
};

export default detail;
