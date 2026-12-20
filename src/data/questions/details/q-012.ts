import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-012",
  "description": "List the title and box office gross (in millions) for all movies released after the year 2015.",
  "requiredColumns": [
    "title",
    "box_office_millions"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies Released After 2015\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, box_office_millions\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, box_office_millions FROM movies WHERE release_year > 2015;",
  "hint": "Filter movies in WHERE for release_year strictly greater than 2015.",
  "explanation": "Filtering WHERE release_year > 2015 restricts the movies projection to films released from 2016 onward while returning title and box_office_millions. Because 'after the year 2015' excludes 2015 itself, using >= 2015 is a common boundary error. An alternative expression is release_year >= 2016, which produces identical results for integer release years."
};

export default detail;
