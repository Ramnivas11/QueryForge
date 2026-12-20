import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-291",
  "description": "Find author nationalities shared by at least 2 authors.",
  "requiredColumns": [
    "country",
    "author_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Authors from Same Country\n-- Database: Public Library Network | Target Table(s): authors\n-- Required Output Columns: country, author_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT country, COUNT(*) AS author_count FROM authors GROUP BY country HAVING COUNT(*) >= 2;",
  "hint": "Group authors by country and filter for countries with at least two authors.",
  "explanation": "Grouping the authors table by country and applying HAVING COUNT(*) >= 2 returns every nationality represented by two or more cataloged authors. Using >= 2 includes countries with exactly two authors, whereas > 2 would omit them. Remember not to filter individual rows in WHERE since row counts only exist after GROUP BY."
};

export default detail;
