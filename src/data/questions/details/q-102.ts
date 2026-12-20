import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-102",
  "description": "Select movie title, genre_name, and box_office_millions.",
  "requiredColumns": [
    "title",
    "genre_name",
    "box_office_millions"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies with Genre Names\n-- Database: Cinema & Streaming Platform | Target Table(s): genres, movies\n-- Required Output Columns: title, genre_name, box_office_millions\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.title, g.genre_name, m.box_office_millions FROM movies m INNER JOIN genres g ON m.genre_id = g.genre_id;",
  "hint": "Combine movies and genres with an inner join matching on genre_id.",
  "explanation": "An INNER JOIN between movies (m) and genres (g) on m.genre_id = g.genre_id enriches movie titles and box office grosses with each film's genre_name. Using an explicit JOIN ... ON clause is cleaner and less error-prone than older comma-separated FROM syntax, which risks accidental Cartesian products if the WHERE join filter is omitted."
};

export default detail;
