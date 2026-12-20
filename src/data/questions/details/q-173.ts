import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-173",
  "description": "Categorize release year: 'Classic' if release_year < 2005, 'Modern' if release_year < 2020, else 'Recent'. Return title, release_year, and era.",
  "requiredColumns": [
    "title",
    "release_year",
    "era"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movie Era Categorization\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, release_year, era\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, release_year, CASE WHEN release_year < 2005 THEN 'Classic' WHEN release_year < 2020 THEN 'Modern' ELSE 'Recent' END AS era FROM movies;",
  "hint": "Branch on release_year in ascending chronological order using a searched CASE expression.",
  "explanation": "Evaluating release_year < 2005 first and release_year < 2020 second inside a searched CASE expression splits the catalog into three non-overlapping historical periods, with 2020 and newer falling into ELSE. Checking ascending upper bounds (< 2005 before < 2020) works by the same short-circuit rule as descending lower bounds. Putting < 2020 before < 2005 is a common bug that traps pre-2005 films in the Modern bucket."
};

export default detail;
