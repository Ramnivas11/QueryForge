import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-204",
  "description": "Return each professor's name alongside clean_name with the leading 'Dr. ' title removed.",
  "requiredColumns": [
    "name",
    "clean_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Professor Title Prefix Removal\n-- Database: Academic University | Target Table(s): professors\n-- Required Output Columns: name, clean_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, REPLACE(name, 'Dr. ', '') AS clean_name FROM professors;",
  "hint": "Strip the literal prefix 'Dr. ' from name using SQLite's string replacement function.",
  "explanation": "REPLACE(name, 'Dr. ', '') scans each professor's name and substitutes an empty string wherever 'Dr. ' appears, leaving the remaining name untouched. Including the trailing space in 'Dr. ' ensures clean output without leading whitespace. Note that REPLACE() matches case-sensitively and replaces every occurrence in the string, whereas SUBSTR() with a CASE check would be an alternative if you only wanted to strip prefixes at the start."
};

export default detail;
