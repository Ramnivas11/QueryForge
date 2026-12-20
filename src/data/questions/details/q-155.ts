import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-155",
  "description": "Using a CTE MovieProfit, calculate ROI (box_office_millions divided by budget_millions) for each movie, and return title and roi for movies with roi of at least 4.0.",
  "requiredColumns": [
    "title",
    "roi"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movie Profitability Multiplier CTE\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, roi\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH MovieProfit AS (SELECT title, (box_office_millions / budget_millions) AS roi FROM movies) SELECT title, roi FROM MovieProfit WHERE roi >= 4.0;",
  "hint": "Compute the box office to budget ratio inside a MovieProfit CTE, then filter rows meeting the 4.0 threshold.",
  "explanation": "Calculating box_office_millions / budget_millions AS roi inside the MovieProfit CTE defines the derived metric once so the outer WHERE clause can filter roi >= 4.0 cleanly without duplicating division expressions. Because both columns are stored as REAL values in this schema, division keeps fractional precision; on integer columns in SQLite, multiplying by 1.0 would be needed to avoid truncation."
};

export default detail;
