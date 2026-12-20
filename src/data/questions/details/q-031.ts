import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-031",
  "description": "Select title and budget_millions for movies in genre 1 (Sci-Fi) that cost more than 100 million.",
  "requiredColumns": [
    "title",
    "budget_millions"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: High-Budget Sci-Fi Movies\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, budget_millions\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, budget_millions FROM movies WHERE genre_id = 1 AND budget_millions > 100;",
  "hint": "Filter movies matching genre_id 1 and budget_millions strictly over 100.",
  "explanation": "Combining WHERE genre_id = 1 AND budget_millions > 100 isolates Sci-Fi films whose production budget exceeded $100M, projecting title and budget_millions. Note that budget_millions is already stored in millions (so compare > 100, not > 100000000), and use > rather than >=."
};

export default detail;
