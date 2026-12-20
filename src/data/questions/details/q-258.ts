import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-258",
  "description": "Rank books by pages descending without gaps on ties within each genre as page_rank. Return genre, title, pages, and page_rank, ordered by genre and page_rank.",
  "requiredColumns": [
    "genre",
    "title",
    "pages",
    "page_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "genre",
    "page_rank"
  ],
  "starterQuery": "-- Problem: Rank Books by Page Count per Genre\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: genre, title, pages, page_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT genre, title, pages, DENSE_RANK() OVER (PARTITION BY genre ORDER BY pages DESC) AS page_rank FROM books ORDER BY genre, page_rank;",
  "hint": "Apply a gapless window ranking function partitioned by genre and ordered by pages descending.",
  "explanation": "Using DENSE_RANK() OVER (PARTITION BY genre ORDER BY pages DESC) partitions books by genre and assigns gapless ranks from longest to shortest page count inside each genre. Ordering the outer query by genre and page_rank groups each genre's books cleanly in descending length order. Forgetting PARTITION BY genre ranks all books globally rather than per genre."
};

export default detail;
