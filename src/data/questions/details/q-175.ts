import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-175",
  "description": "Classify books by page count: 'Epic' if pages >= 500, 'Standard' if pages >= 300, else 'Short'. Return title, pages, and length_category.",
  "requiredColumns": [
    "title",
    "pages",
    "length_category"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Book Length Category\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, pages, length_category\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, pages, CASE WHEN pages >= 500 THEN 'Epic' WHEN pages >= 300 THEN 'Standard' ELSE 'Short' END AS length_category FROM books;",
  "hint": "Use a searched CASE expression on pages starting from 500 pages down to 300 pages.",
  "explanation": "Evaluating pages >= 500 before pages >= 300 inside a searched CASE expression categorizes books into Epic, Standard, and Short length tiers without overlapping conditions. Ordering thresholds descending lets the ELSE clause catch everything under 300 pages cleanly. Watch out for omitting ELSE or reversing the two WHEN thresholds, which breaks classification for books of 500+ pages."
};

export default detail;
