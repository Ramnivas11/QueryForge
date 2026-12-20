import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-274",
  "description": "Calculate the cumulative box_office_millions ordered by release_year and movie_id ascending as running_box_office. Return title, release_year, and running_box_office.",
  "requiredColumns": [
    "title",
    "release_year",
    "running_box_office"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Cumulative Box Office by Release Year\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, release_year, running_box_office\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, release_year, SUM(box_office_millions) OVER (ORDER BY release_year, movie_id) AS running_box_office FROM movies ORDER BY release_year, movie_id;",
  "hint": "Use a cumulative SUM() window over box_office_millions ordered by release_year and movie_id.",
  "explanation": "Adding ORDER BY release_year, movie_id inside SUM(box_office_millions) OVER (...) produces a running total across the catalog in chronological release order. Including movie_id as a secondary sort key breaks ties deterministically so movies released in the same year accumulate step by step rather than jumping together under SQLite's default RANGE window frame. Mirror that exact sort order in the outer ORDER BY clause."
};

export default detail;
