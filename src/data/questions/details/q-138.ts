import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-138",
  "description": "Find all movies whose average rating score is higher than the average score of Inception (movie_id = 1).",
  "requiredColumns": [
    "movie_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movies with Rating Score Higher Than Inception\n-- Database: Cinema & Streaming Platform | Target Table(s): movies, ratings\n-- Required Output Columns: movie_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT movie_id FROM ratings GROUP BY movie_id HAVING AVG(score) > (SELECT AVG(score) FROM ratings WHERE movie_id = 1);",
  "hint": "Group ratings by movie_id and compare each movie's average score in HAVING against a scalar subquery for movie_id 1.",
  "explanation": "Grouping ratings by movie_id enables HAVING AVG(score) > (...) to compare each film's mean score against a scalar subquery computing the average score for movie_id = 1. Placing the scalar subquery inside HAVING works because HAVING evaluates once per group after aggregation. A common mistake is putting AVG(score) inside WHERE, or forgetting to include movie_id = 1 inside the subquery so it compares against the global average across all movies."
};

export default detail;
