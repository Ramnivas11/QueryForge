import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-289",
  "description": "Find birth years that are shared by multiple actors.",
  "requiredColumns": [
    "birth_year",
    "actor_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Actors Born in Same Birth Year\n-- Database: Cinema & Streaming Platform | Target Table(s): actors\n-- Required Output Columns: birth_year, actor_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT birth_year, COUNT(*) AS actor_count FROM actors GROUP BY birth_year HAVING COUNT(*) > 1;",
  "hint": "Group actors by birth_year and filter for birth years with more than one actor.",
  "explanation": "Grouping actors by birth_year and applying HAVING COUNT(*) > 1 identifies birth years represented by multiple actors in the catalog. Putting birth_year in GROUP BY collapses matching years before COUNT(*) runs, and HAVING filters the aggregated counts afterward. Watch out for omitting birth_year from SELECT or writing >= 1 instead of > 1."
};

export default detail;
