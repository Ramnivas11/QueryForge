import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-256",
  "description": "Rank all movies by box_office_millions descending (allowing gaps on ties) as box_office_rank. Return title, box_office_millions, and box_office_rank, ordered by box_office_rank.",
  "requiredColumns": [
    "title",
    "box_office_millions",
    "box_office_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "box_office_rank"
  ],
  "starterQuery": "-- Problem: Rank Movies by Box Office Revenue\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, box_office_millions, box_office_rank\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, box_office_millions, RANK() OVER (ORDER BY box_office_millions DESC) AS box_office_rank FROM movies ORDER BY box_office_rank;",
  "hint": "Rank movies by box_office_millions descending using the competition window function that leaves gaps on ties.",
  "explanation": "RANK() OVER (ORDER BY box_office_millions DESC) calculates box office standings across the entire movies table with competition-style gaps after tied grosses. Sorting the final result by box_office_rank orders blockbusters from rank 1 downward. A common pitfall is omitting DESC inside OVER(), which ranks the lowest-grossing films at rank 1."
};

export default detail;
