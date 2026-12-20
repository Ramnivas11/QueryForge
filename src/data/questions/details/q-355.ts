import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-355",
  "description": "Compute each rated movie's average user score and compare it against the average of movie scores within the same genre. Return title, genre_id, movie_score (rounded to 2 decimals), and genre_benchmark (rounded to 2 decimals) for movies whose unrounded score strictly exceeds their unrounded genre benchmark. Order by movie_score descending and title ascending.",
  "requiredColumns": [
    "title",
    "genre_id",
    "movie_score",
    "genre_benchmark"
  ],
  "orderMatters": true,
  "orderBy": [
    "movie_score",
    "title"
  ],
  "starterQuery": "-- Recommendation Engine SQL: Movies Above Genre Rating Benchmark\nWITH MovieScores AS (\n  SELECT m.movie_id, m.title, m.genre_id\n  -- TODO: Compute each movie's average rating and compare to its genre average\n  FROM movies m\n)\nSELECT * FROM MovieScores;",
  "solutionQuery": "WITH MovieScores AS (\n  SELECT\n    m.movie_id,\n    m.title,\n    m.genre_id,\n    AVG(r.score) AS raw_movie_score\n  FROM movies m\n  JOIN ratings r ON m.movie_id = r.movie_id\n  GROUP BY m.movie_id, m.title, m.genre_id\n),\nGenreBenchmarks AS (\n  SELECT\n    title,\n    genre_id,\n    raw_movie_score,\n    AVG(raw_movie_score) OVER (PARTITION BY genre_id) AS raw_genre_benchmark\n  FROM MovieScores\n)\nSELECT\n  title,\n  genre_id,\n  ROUND(raw_movie_score, 2) AS movie_score,\n  ROUND(raw_genre_benchmark, 2) AS genre_benchmark\nFROM GenreBenchmarks\nWHERE raw_movie_score > raw_genre_benchmark\nORDER BY movie_score DESC, title ASC;",
  "hint": "Compute each movie's average score in a first CTE, derive each genre's average of those movie scores in a second CTE, then compare and round.",
  "explanation": "Chaining two CTEs first aggregates AVG(r.score) per movie so every rated film receives equal weight regardless of review volume, and then uses AVG(raw_movie_score) OVER (PARTITION BY genre_id) to attach the genre's mean score to each movie row. Comparing raw_movie_score > raw_genre_benchmark before applying ROUND(..., 2) avoids rounding edge-case mismatches. Computing a raw genre average directly over the ratings table is a common mistake because movies with more ratings skew the genre mean.",
  "scenario": "Recommendation algorithms boost movies whose average user rating exceeds the overall average rating of their genre."
};

export default detail;
