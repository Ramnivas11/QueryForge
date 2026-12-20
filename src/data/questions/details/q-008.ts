import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-008",
  "description": "Identify all courses that confer exactly 4 credits.",
  "requiredColumns": [
    "course_code",
    "title",
    "credits"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Four Credit Courses\n-- Database: Academic University | Target Table(s): courses\n-- Required Output Columns: course_code, title, credits\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT course_code, title, credits FROM courses WHERE credits = 4;",
  "hint": "Filter courses in the WHERE clause where credits equals 4.",
  "explanation": "Combining column projection (course_code, title, credits) with WHERE credits = 4 isolates courses carrying an exact 4-credit load. Because credits is numeric, comparing directly against 4 without quotes performs an exact integer match. A common mistake is wrapping 4 in quotes unnecessarily or projecting all columns with SELECT * instead of the three requested fields."
};

export default detail;
