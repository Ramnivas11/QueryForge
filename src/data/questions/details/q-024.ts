import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-024",
  "description": "Find all products whose names contain the word 'Desk' anywhere in the string.",
  "requiredColumns": [
    "name",
    "price"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Search Products by Keyword\n-- Database: E-Commerce Marketplace | Target Table(s): products\n-- Required Output Columns: name, price\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
  "hint": "Use the LIKE operator with leading and trailing % wildcards around 'Desk'.",
  "explanation": "LIKE '%Desk%' matches any product name containing 'Desk' at the beginning, middle, or end because the % wildcard matches zero or more characters. Omitting either % wildcard restricts matches strictly to names starting or ending with 'Desk'. Note that in SQLite, LIKE is case-insensitive for ASCII letters by default, whereas GLOB uses case-sensitive Unix wildcards (*)."
};

export default detail;
