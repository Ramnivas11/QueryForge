import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-242",
  "description": "Find member IDs who borrowed a 'Tech' book EXCEPT those who borrowed a 'Dystopian' book.",
  "requiredColumns": [
    "member_id"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Members Who Borrowed Tech Books but Not Dystopian\n-- Database: Public Library Network | Target Table(s): books, book_loans\n-- Required Output Columns: member_id\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Tech' EXCEPT SELECT bl.member_id FROM book_loans bl JOIN books b ON bl.book_id = b.book_id WHERE b.genre = 'Dystopian';",
  "hint": "Join book_loans to books for each genre and subtract Dystopian borrowers from Tech borrowers with EXCEPT.",
  "explanation": "Combining two multi-table SELECT queries with EXCEPT returns member_id values who borrowed at least one 'Tech' book and removes anyone who ever borrowed a 'Dystopian' book. Filtering WHERE b.genre != 'Dystopian' in a single query is a common bug because it still lets through a member who borrowed both a Tech book and a Dystopian book. Using GROUP BY bl.member_id with conditional HAVING counts is a single-scan alternative."
};

export default detail;
