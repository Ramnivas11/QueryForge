import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-221",
  "description": "Find title and release_year for all movies released in the year 2000 or later.",
  "requiredColumns": [
    "title",
    "release_year"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies Released in 21st Century\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, release_year\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, release_year FROM movies WHERE release_year >= 2000;",
  "hint": "Filter movies where release_year is greater than or equal to 2000.",
  "explanation": "Applying WHERE release_year >= 2000 selects all films released in 2000 or later while projecting title and release_year. Using strictly > 2000 is a common off-by-one mistake that drops films released in the year 2000 itself."
};

export default detail;
