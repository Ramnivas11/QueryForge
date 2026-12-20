import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-027",
  "description": "Find students who enrolled in the year 2022 or 2023 majoring in 'Computer Science'.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "enrollment_year"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Recent Undergraduates\n-- Database: Academic University | Target Table(s): students\n-- Required Output Columns: first_name, last_name, enrollment_year\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT first_name, last_name, enrollment_year FROM students WHERE major = 'Computer Science' AND enrollment_year >= 2022;",
  "hint": "Filter students by Computer Science major alongside enrollment_year in 2022 or 2023.",
  "explanation": "Combining major = 'Computer Science' with enrollment_year >= 2022 (or enrollment_year IN (2022, 2023)) selects Computer Science students from the 2022 and 2023 cohorts. If future years like 2024 existed in another dataset, BETWEEN 2022 AND 2023 or IN (2022, 2023) is even tighter than >= 2022. Remember exact spelling and capitalization of 'Computer Science'."
};

export default detail;
