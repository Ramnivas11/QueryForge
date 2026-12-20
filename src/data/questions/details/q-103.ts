import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-103",
  "description": "List movie title, actor_name, and character_name.",
  "requiredColumns": [
    "title",
    "actor_name",
    "character_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movie Cast List with Characters\n-- Database: Cinema & Streaming Platform | Target Table(s): movies, actors, movie_cast\n-- Required Output Columns: title, actor_name, character_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.title, a.actor_name, mc.character_name FROM movie_cast mc INNER JOIN movies m ON mc.movie_id = m.movie_id INNER JOIN actors a ON mc.actor_id = a.actor_id;",
  "hint": "Link movies and actors through the movie_cast junction table using two inner joins.",
  "explanation": "Because multiple actors appear in multiple films, movie_cast serves as the junction table connecting movies on movie_id and actors on actor_id. Selecting m.title, a.actor_name, and mc.character_name pulls attributes from all three tables into a single cast sheet. Using LEFT JOIN from movies would include uncast films with NULL actors, whereas INNER JOIN cleanly lists actual cast credits."
};

export default detail;
