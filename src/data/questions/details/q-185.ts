import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-185",
  "description": "Return review_id, rating, and display_comment (the review comment, or 'No Comment Provided' when null).",
  "requiredColumns": [
    "review_id",
    "rating",
    "display_comment"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Review Comments with Fallback\n-- Database: E-Commerce Marketplace | Target Table(s): reviews\n-- Required Output Columns: review_id, rating, display_comment\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT review_id, rating, COALESCE(comment, 'No Comment Provided') AS display_comment FROM reviews;",
  "hint": "Wrap the nullable comment column in COALESCE() with the fallback message.",
  "explanation": "COALESCE(comment, 'No Comment Provided') evaluates its arguments left to right and returns the first non-null value, replacing missing review text with a clean default string. Compared to writing a full CASE WHEN comment IS NULL expression, COALESCE is more concise and standard across SQL dialects. Be aware that COALESCE only replaces SQL NULL values—empty strings '' would pass through unless also handled with NULLIF(comment, '')."
};

export default detail;
