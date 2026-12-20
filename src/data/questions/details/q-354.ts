import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-354",
  "description": "Include only cast appearances with billing_order <= 2 and aggregate per actor to return actor_name, starred_films_count, and total_box_office_millions (sum of box_office_millions rounded to 1 decimal place). Order by total_box_office_millions descending and actor_name ascending.",
  "requiredColumns": [
    "actor_name",
    "starred_films_count",
    "total_box_office_millions"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_box_office_millions",
    "actor_name"
  ],
  "starterQuery": "-- Talent Analytics SQL: Lead Actor Bankability\nSELECT a.actor_name\nFROM actors a\nJOIN movie_cast mc ON a.actor_id = mc.actor_id\nJOIN movies m ON mc.movie_id = m.movie_id;",
  "solutionQuery": "SELECT\n  a.actor_name,\n  COUNT(m.movie_id) AS starred_films_count,\n  ROUND(SUM(m.box_office_millions), 1) AS total_box_office_millions\nFROM actors a\nJOIN movie_cast mc ON a.actor_id = mc.actor_id\nJOIN movies m ON mc.movie_id = m.movie_id\nWHERE mc.billing_order <= 2\nGROUP BY a.actor_id, a.actor_name\nORDER BY total_box_office_millions DESC, a.actor_name ASC;",
  "hint": "Join actors, movie_cast, and movies, restrict to billing_order at most 2, and aggregate per actor.",
  "explanation": "Filtering WHERE mc.billing_order <= 2 after joining actors, movie_cast, and movies restricts box office attribution strictly to top-billed lead appearances before grouping by actor. Grouping by both a.actor_id and a.actor_name ensures distinct actors who share a name are never merged, while COUNT(m.movie_id) and ROUND(SUM(m.box_office_millions), 1) produce the required totals. Placing the billing_order filter in HAVING instead of WHERE fails because billing_order is a row-level attribute.",
  "scenario": "Talent casting analysts measure an actor’s bankability by totaling the box office gross of movies where the actor held top-2 billing (billing_order <= 2)."
};

export default detail;
