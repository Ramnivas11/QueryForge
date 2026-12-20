import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-207",
  "description": "Find movie titles that contain the word 'The' anywhere in the title.",
  "requiredColumns": [
    "title"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Movie Title Word Search with LIKE\n-- Database: Cinema & Streaming Platform | Target Table(s): movies\n-- Required Output Columns: title\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title FROM movies WHERE title LIKE '%The%';",
  "hint": "Match substrings containing 'The' using LIKE with % wildcards on both sides.",
  "explanation": "Filtering WHERE title LIKE '%The%' finds movie titles where 'The' appears anywhere—beginning, middle, or end—because % matches zero or more characters. Note that SQLite's LIKE is case-insensitive for ASCII letters by default, so it can also match 'the' inside words; adding a space or checking GLOB '*The*' is an alternative when strict case matching is needed."
};

export default detail;
