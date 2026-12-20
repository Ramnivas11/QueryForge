import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-306",
  "description": "Calculate the net return on investment percentage for each movie ((box_office_millions minus budget_millions) over budget_millions, times 100), rounded to 2 decimal places as net_roi_pct. Return title and net_roi_pct.",
  "requiredColumns": [
    "title",
    "net_roi_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Film ROI Return on Investment Percentage\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title, net_roi_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, ROUND(((box_office_millions - budget_millions) / budget_millions) * 100, 2) AS net_roi_pct FROM movies;",
  "hint": "Subtract budget_millions from box_office_millions, divide by budget_millions, multiply by 100, and round to 2 decimal places.",
  "explanation": "Subtracting budget_millions from box_office_millions yields net theatrical profit, which is divided by budget_millions and multiplied by 100 inside ROUND(..., 2) to produce net_roi_pct. Be careful not to omit the subtraction of budget_millions—dividing box_office_millions directly by budget gives a revenue multiple rather than net ROI percentage. Wrapping the numerator in parentheses prevents operator precedence from dividing before subtracting."
};

export default detail;
