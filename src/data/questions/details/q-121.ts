import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-121",
  "description": "Find actors in the database who are not listed in movie_cast for any movie.",
  "requiredColumns": [
    "actor_id",
    "actor_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actors Not Cast in Any Movies\n-- Database: Cinema & Streaming Platform | Target Table(s): actors, movie_cast\n-- Required Output Columns: actor_id, actor_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT a.actor_id, a.actor_name FROM actors a LEFT JOIN movie_cast mc ON a.actor_id = mc.actor_id WHERE mc.movie_id IS NULL;",
  "hint": "Left join actors to movie_cast and filter for rows with no cast match.",
  "explanation": "Using a LEFT JOIN from actors to the movie_cast junction table ensures uncast actors remain visible with NULL movie_id values, which WHERE mc.movie_id IS NULL isolates. This anti-join pattern handles many-to-many tables cleanly without needing to touch the movies table at all. A frequent mistake is joining actors -> movie_cast -> movies with inner joins, which removes the very actors you want to find."
};

export default detail;
