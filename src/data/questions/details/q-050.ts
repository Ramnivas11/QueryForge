import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-050",
  "description": "List the top 3 books with the most pages, ordered by pages descending.",
  "requiredColumns": [
    "title",
    "pages"
  ],
  "orderMatters": true,
  "orderBy": [
    "pages"
  ],
  "starterQuery": "-- Problem: Longest Books by Page Count\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, pages\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, pages FROM books ORDER BY pages DESC LIMIT 3;",
  "hint": "Sort books by pages descending and keep the top 3 rows.",
  "explanation": "ORDER BY pages DESC LIMIT 3 arranges books from highest page count to lowest and returns title and pages for the three longest titles. Leaving out DESC reverses the list and outputs the three shortest books instead."
};

export default detail;
