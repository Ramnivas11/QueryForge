import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-356",
  "description": "Assign every movie into one of 4 runtime quartiles (runtime_quartile) ordered by duration_minutes ascending (with movie_id ascending as tiebreaker). Return title, duration_minutes, and runtime_quartile ordered by duration_minutes ascending and movie_id ascending.",
  "requiredColumns": [
    "title",
    "duration_minutes",
    "runtime_quartile"
  ],
  "orderMatters": true,
  "starterQuery": "-- Content Catalog SQL: Runtime Quartile Bucketing\nSELECT title, duration_minutes\nFROM movies;",
  "solutionQuery": "SELECT\n  title,\n  duration_minutes,\n  NTILE(4) OVER (ORDER BY duration_minutes ASC, movie_id ASC) AS runtime_quartile\nFROM movies\nORDER BY duration_minutes ASC, movie_id ASC;",
  "hint": "Distribute movies into four equal buckets ordered by duration_minutes and movie_id using a window tiling function.",
  "explanation": "NTILE(4) OVER (ORDER BY duration_minutes ASC, movie_id ASC) partitions the sorted movie catalog into four evenly sized runtime quartiles numbered 1 through 4. Including movie_id ascending as a tie-breaker makes quartile assignment deterministic whenever two films share the same runtime. Mirroring the exact sort order in the outer ORDER BY clause keeps quartiles contiguous from shortest to longest.",
  "scenario": "Content catalog UI designers group films into 4 runtime duration quartiles so viewers can filter between quick watches and epic features."
};

export default detail;
