import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-327",
  "description": "Find actors who have appeared in more than 1 movie in our catalog.",
  "requiredColumns": [
    "actor_name",
    "film_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actors Appearing in Multiple Movies\n-- Database: Cinema & Streaming Platform | Target Table(s): actors, movie_cast\n-- Required Output Columns: actor_name, film_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT a.actor_name, COUNT(mc.movie_id) AS film_count FROM actors a JOIN movie_cast mc ON a.actor_id = mc.actor_id GROUP BY a.actor_id, a.actor_name HAVING COUNT(mc.movie_id) > 1;",
  "hint": "Join actors with movie_cast, group by actor, and filter for actors appearing in more than one film.",
  "explanation": "Joining actors to movie_cast on actor_id connects actor names to each film credit, and grouping by a.actor_id and a.actor_name enables HAVING COUNT(mc.movie_id) > 1 to isolate multi-film actors. Including actor_id in GROUP BY prevents merging two distinct actors who happen to share the same name. A common mistake is placing the count check in WHERE instead of HAVING, or using an EXISTS self-join when a simple grouped HAVING clause is clearer."
};

export default detail;
