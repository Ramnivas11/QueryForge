import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-083",
  "description": "Find course IDs whose average grade score is strictly below 85.0.",
  "requiredColumns": [
    "course_id",
    "avg_score"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Courses with Low Average Grades\n-- Database: Academic University | Target Table(s): enrollments\n-- Required Output Columns: course_id, avg_score\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_id, AVG(grade_score) AS avg_score FROM enrollments GROUP BY course_id HAVING AVG(grade_score) < 85.0;",
  "hint": "Group enrollments by course_id and use HAVING to keep courses whose average score is under 85.0.",
  "explanation": "This query groups enrollments by course_id and uses HAVING AVG(grade_score) < 85.0 to filter for courses with lower average grades while returning both course_id and avg_score. Using WHERE grade_score < 85.0 instead of HAVING is a frequent mistake because it discards high individual grades before averaging, falsely flagging courses whose true class average is 85 or higher. Wrapping the grouped averages in a CTE and filtering in the outer WHERE works as an equivalent alternative."
};

export default detail;
