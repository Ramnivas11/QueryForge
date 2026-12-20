import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-298",
  "description": "For salaries in effective_year 2023 with a non-null bonus, calculate bonus as a percentage of base amount rounded to 2 decimal places as bonus_pct. Return emp_id and bonus_pct.",
  "requiredColumns": [
    "emp_id",
    "bonus_pct"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Employee Bonus Percentage of Base Salary\n-- Database: Corporate HR & Projects | Target Table(s): salaries\n-- Required Output Columns: emp_id, bonus_pct\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT emp_id, ROUND((bonus / amount) * 100, 2) AS bonus_pct FROM salaries WHERE effective_year = 2023 AND bonus IS NOT NULL;",
  "hint": "Filter salaries for effective_year 2023 and non-null bonus, then divide bonus by amount, scale by 100, and round.",
  "explanation": "Filtering WHERE effective_year = 2023 AND bonus IS NOT NULL restricts the calculation to 2023 compensation records with recorded bonuses before computing ROUND((bonus / amount) * 100, 2). Testing bonus IS NOT NULL (instead of != NULL) prevents NULL propagation from turning missing bonuses into NULL percentages. Because bonus and amount are REAL or scaled nicely here, dividing bonus by amount keeps fractional precision—in integer schemas, multiply by 100.0 first to avoid integer truncation."
};

export default detail;
