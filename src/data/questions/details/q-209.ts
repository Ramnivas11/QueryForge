import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-209",
  "description": "List book titles and their character length as title_len, ordered by title_len descending.",
  "requiredColumns": [
    "title",
    "title_len"
  ],
  "orderMatters": true,
  "orderBy": [
    "title_len"
  ],
  "starterQuery": "-- Problem: Book Title Length Ordering\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, title_len\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC;",
  "hint": "Compute character count per title with LENGTH() and sort descending by that length.",
  "explanation": "LENGTH(title) computes the character count of every book title so ORDER BY title_len DESC sorts longest titles first. SQLite allows referencing a SELECT alias directly inside ORDER BY, though repeating LENGTH(title) in ORDER BY works identically and is required in some other SQL dialects. Keep in mind that LENGTH() counts leading, trailing, and interior spaces as characters."
};

export default detail;
