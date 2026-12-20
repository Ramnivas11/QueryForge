import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-139",
  "description": "Find actor names who appeared in movie_id 1 (Inception) using an IN subquery.",
  "requiredColumns": [
    "actor_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actors Cast in Christopher Nolan Film\n-- Database: Cinema & Streaming Platform | Target Table(s): actors, movie_cast\n-- Required Output Columns: actor_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT actor_name FROM actors WHERE actor_id IN (SELECT actor_id FROM movie_cast WHERE movie_id = 1);",
  "hint": "Filter actors with an IN subquery that selects actor_id values from movie_cast for movie_id 1.",
  "explanation": "An IN subquery fetches the set of actor_id values linked to movie_id = 1 in movie_cast, and the outer query matches those IDs against actors to return each actor's name. Using IN avoids needing DISTINCT if an actor ever held multiple character roles in the same film, unlike a direct join. A correlated EXISTS subquery or an INNER JOIN with DISTINCT are clean alternatives."
};

export default detail;
