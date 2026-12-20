import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-174",
  "description": "Classify movies: 'Megahit' if box_office_millions >= 500, 'Hit' if box_office_millions >= 100, else 'Modest'. Return title, box_office_millions, and hit_category.",
  "requiredColumns": [
    "title",
    "box_office_millions",
    "hit_category"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Box Office Hit Classification\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, box_office_millions, hit_category\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, box_office_millions, CASE WHEN box_office_millions >= 500 THEN 'Megahit' WHEN box_office_millions >= 100 THEN 'Hit' ELSE 'Modest' END AS hit_category FROM movies;",
  "hint": "Compare box_office_millions from highest threshold downward inside a searched CASE expression.",
  "explanation": "A searched CASE expression ordered from box_office_millions >= 500 down to >= 100 separates Megahit, Hit, and Modest films in a single scan. Using >= rather than > ensures boundary totals of exactly 500 or 100 million enter the higher tier as specified. Checking >= 100 first without an upper bound would swallow 500+ million blockbusters into the Hit category."
};

export default detail;
