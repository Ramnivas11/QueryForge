import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-067",
  "description": "Calculate the cumulative box office gross (in millions) for all catalog movies.",
  "requiredColumns": [
    "total_box_office"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Total Film Box Office Gross\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: total_box_office\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT SUM(box_office_millions) AS total_box_office FROM movies;",
  "hint": "Apply SUM() to box_office_millions across the entire movies table.",
  "explanation": "SUM(box_office_millions) totals theatrical revenue across all rows in movies and projects a single value aliased total_box_office. Since box_office_millions is already recorded in millions, no unit conversion factor is needed. A common mistake is counting rows or grouping by genre_id when a single catalog-wide sum is required."
};

export default detail;
