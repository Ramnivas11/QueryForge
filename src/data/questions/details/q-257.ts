import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-257",
  "description": "Find the single highest-grossing movie in each genre using a window ranking function. Return genre_id, title, and box_office_millions.",
  "requiredColumns": [
    "genre_id",
    "title",
    "box_office_millions"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Top Movie in Each Genre\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: genre_id, title, box_office_millions\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH GenreHits AS (SELECT genre_id, title, box_office_millions, ROW_NUMBER() OVER (PARTITION BY genre_id ORDER BY box_office_millions DESC) AS rn FROM movies) SELECT genre_id, title, box_office_millions FROM GenreHits WHERE rn = 1;",
  "hint": "Use a window ranking function partitioned by genre_id and ordered by box_office_millions descending in a CTE, then keep rank 1.",
  "explanation": "By partitioning the movies table by genre_id and ordering by box_office_millions descending with ROW_NUMBER(), the query identifies the highest-grossing title inside each genre partition. An outer WHERE clause then isolates rank 1 cleanly without needing a self-join back to an aggregated MAX() subquery. A common mistake is grouping by genre_id and selecting MAX(box_office_millions) alongside title, which yields an indeterminate movie title in SQLite."
};

export default detail;
