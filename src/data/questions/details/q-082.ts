import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-082",
  "description": "Calculate the average grade_score for each course_id in enrollments.",
  "requiredColumns": [
    "course_id",
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Average Grade by Course\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: course_id, avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id;",
  "hint": "Group enrollments by course_id and calculate the mean grade_score per group.",
  "explanation": "Grouping the enrollments table by course_id enables AVG(grade_score) to calculate the mean grade across all enrolled students for each course. AVG() ignores any NULL grade_score entries automatically while summing non-null scores divided by their count. A common mistake is forgetting GROUP BY course_id when selecting course_id alongside AVG(grade_score), which causes SQLite to return a single arbitrary course_id with the global average."
};

export default detail;
